import { createHash } from 'node:crypto';
import db, { closeConnection } from '../src/config/database.js';
import { getAllCountryProfileEntries } from '../src/services/africaComplianceCatalogue.js';

async function syncProfiles() {
  const entries = await getAllCountryProfileEntries();
  if (!entries.length) throw new Error('No country compliance profiles were loaded.');

  await db.tx(async (transaction) => {
    for (const entry of entries) {
      const { batchId, researchAsOf, profile } = entry;
      const coverageStatus = profile.coverageStatus || profile.researchStatus || entry.batchReleaseStatus;
      const serializedProfile = JSON.stringify(profile);
      const sourceHash = createHash('sha256').update(serializedProfile).digest('hex');
      const values = [profile.code, batchId, researchAsOf, coverageStatus, sourceHash, serializedProfile];

      await transaction.none(`INSERT INTO jurisdiction_compliance_profile_versions
        (country_code,batch_id,research_as_of,coverage_status,source_hash,profile)
        VALUES ($1,$2,$3,$4,$5,$6::jsonb)
        ON CONFLICT (country_code,source_hash) DO NOTHING`, values);

      await transaction.none(`INSERT INTO jurisdiction_compliance_profiles
        (country_code,batch_id,research_as_of,coverage_status,source_hash,profile)
        VALUES ($1,$2,$3,$4,$5,$6::jsonb)
        ON CONFLICT (country_code) DO UPDATE SET
          batch_id=EXCLUDED.batch_id,
          research_as_of=EXCLUDED.research_as_of,
          coverage_status=EXCLUDED.coverage_status,
          source_hash=EXCLUDED.source_hash,
          profile=EXCLUDED.profile,
          updated_at=NOW()
        WHERE jurisdiction_compliance_profiles.source_hash <> EXCLUDED.source_hash`, values);
    }
  });

  console.log(`Synchronized ${entries.length} versioned non-South-African research profiles.`);
  console.log('Profiles remain research-only until the legal publication gates are completed.');
}

syncProfiles()
  .catch((error) => {
    console.error(`Africa profile sync failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(closeConnection);
