import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { readFileSync } from 'fs';
import authRoutes from './routes/auth.js';
import complianceRoutes from './routes/compliance.js';
import companyRoutes from './routes/companies.js';
import notificationRoutes from './routes/notifications.js';
import aiRoutes from './routes/ai.js';
import sarsRoutes from './routes/sars.js';
import adminRoutes from './routes/admin.js';
import aiSettingsRoutes from './routes/aiSettings.js';
import documentRoutes from './routes/documents.js';
import regionsRoutes from './routes/regions.js';
import runtimeRoutes from './routes/runtime.js';
import i18nRoutes from './routes/i18n.js';
import { errorHandler } from './middleware/errorHandler.js';
import { requestLogger } from './middleware/requestLogger.js';
import { healthCheck } from './config/database.js';
import { eventStream, publishWrites } from './services/realtime.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const appVersion = (()=>{ try { return JSON.parse(readFileSync(path.join(__dirname,'../package.json'),'utf8')).version; } catch { return 'unknown'; } })();
const allowedOrigins = [process.env.FRONTEND_URL || 'http://localhost:5173'];
app.use(cors({
  origin: (origin, cb) => {
    const localOrigins = ['http://localhost:5000','http://127.0.0.1:5000','http://127.0.0.1:5100','http://localhost:5100',process.env.PORT?`http://127.0.0.1:${process.env.PORT}`:null,process.env.PORT?`http://localhost:${process.env.PORT}`:null];
    if (!origin || allowedOrigins.includes(origin) || localOrigins.includes(origin)) return cb(null,true);
    return cb(null,false);
  }, credentials:true,
}));
app.use(express.json({limit:'50mb'}));
app.use(express.urlencoded({limit:'50mb',extended:true}));
app.use(requestLogger);
app.get('/api/events',eventStream);
app.use(publishWrites);
app.use('/api/auth',authRoutes);
app.use('/api/compliance',complianceRoutes);
app.use('/api/companies',companyRoutes);
app.use('/api/notifications',notificationRoutes);
app.use('/api/ai',aiRoutes);
app.use('/api/sars',sarsRoutes);
app.use('/api/admin',adminRoutes);
app.use('/api/ai-settings',aiSettingsRoutes);
app.use('/api/documents',documentRoutes);
app.use('/api/regions',regionsRoutes);
app.use('/api/runtime',runtimeRoutes);
app.use('/api/i18n',i18nRoutes);
app.get('/api/version',(_req,res)=>{
  try { res.json(JSON.parse(readFileSync(path.join(distPath,'version.json'),'utf8'))); }
  catch { res.json({version:'unknown',buildTime:null}); }
});
app.get('/health',async(_req,res)=>{
  const dbHealthy=await healthCheck();
  res.json({status:dbHealthy?'ok':'degraded',timestamp:new Date().toISOString(),database:dbHealthy?'connected':'disconnected',uptime:process.uptime(),version:process.env.SUBMIT_APP_VERSION||process.env.npm_package_version||appVersion});
});
const distPath=process.env.FRONTEND_DIST_DIR||path.join(__dirname,'../../submit-international-frontend/dist');
app.use(express.static(distPath));
app.get('*',(req,res,next)=>{
  if(req.path.startsWith('/api')||req.path==='/health') return next();
  res.sendFile(path.join(distPath,'index.html'));
});
app.use('/api',(req,res)=>res.status(404).json({success:false,message:`No API endpoint for ${req.method} ${req.originalUrl}`}));
app.use(errorHandler);
export default app;
