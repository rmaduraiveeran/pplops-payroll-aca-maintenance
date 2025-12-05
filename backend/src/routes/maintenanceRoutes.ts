import { Router, Request, Response } from 'express';
import { MaintenanceService } from '../services/maintenanceService.js';
import { MaintenanceFilter, MaintenanceUpdate } from '../types/index.js';

const router = Router();
const maintenanceService = new MaintenanceService();

// Get pay period
router.get('/pay-period', async (req: Request, res: Response) => {
  try {
    const payPeriod = await maintenanceService.getPayPeriod();
    res.json(payPeriod);
  } catch (error) {
    console.error('Error fetching pay period:', error);
    res.status(500).json({ error: 'Failed to fetch pay period' });
  }
});

// Get companies
router.get('/companies', async (req: Request, res: Response) => {
  try {
    const companies = await maintenanceService.getCompanies();
    res.json(companies);
  } catch (error: any) {
    console.error('Error fetching companies:', error?.message || error);
    console.error('Full error:', JSON.stringify(error, null, 2));
    res.status(500).json({ error: 'Failed to fetch companies', details: error?.message });
  }
});

// Check for unmaintained records
router.get('/has-unmaintained/:periodEndDate', async (req: Request, res: Response) => {
  try {
    const hasUnmaintained = await maintenanceService.hasUnmaintainedRecords(
      req.params.periodEndDate
    );
    res.json({ hasUnmaintained });
  } catch (error) {
    console.error('Error checking unmaintained records:', error);
    res.status(500).json({ error: 'Failed to check unmaintained records' });
  }
});

// Get maintenance records with filtering and pagination
router.get('/records', async (req: Request, res: Response) => {
  try {
    const filter: MaintenanceFilter = {
      maintenanceType: (req.query.maintenanceType as any) || 'all',
      pageSize: parseInt(req.query.pageSize as string) || 25,
      pageNumber: parseInt(req.query.pageNumber as string) || 1,
      sortBy: (req.query.sortBy as string) || 'homIncludeExclude, homNameFull, homEmployeeNumber',
      sortDirection: (req.query.sortDirection as 'ASC' | 'DESC') || 'ASC',
    };

    const result = await maintenanceService.getMaintenanceRecords(filter);
    res.json(result);
  } catch (error) {
    console.error('Error fetching maintenance records:', error);
    res.status(500).json({ error: 'Failed to fetch maintenance records' });
  }
});

// Update maintenance record
router.put('/records', async (req: Request, res: Response) => {
  try {
    const update: MaintenanceUpdate = req.body;
    const result = await maintenanceService.updateMaintenanceRecord(update);
    if (result.success) {
      res.json(result);
    } else {
      res.status(400).json(result);
    }
  } catch (error) {
    console.error('Error updating maintenance record:', error);
    res.status(500).json({ success: false, error: 'Failed to update maintenance record' });
  }
});

// Get mass update data
router.get('/mass-update/:companyCode/:employeeNumber', async (req: Request, res: Response) => {
  try {
    const { companyCode, employeeNumber } = req.params;
    const records = await maintenanceService.getMassUpdateData(companyCode, employeeNumber);
    res.json(records);
  } catch (error) {
    console.error('Error fetching mass update data:', error);
    res.status(500).json({ error: 'Failed to fetch mass update data' });
  }
});

// Save mass update
router.post('/mass-update', async (req: Request, res: Response) => {
  try {
    const updates: MaintenanceUpdate[] = req.body;
    await maintenanceService.saveMassUpdate(updates);
    res.json({ success: true, message: 'Mass update completed successfully' });
  } catch (error) {
    console.error('Error saving mass update:', error);
    res.status(500).json({ error: 'Failed to save mass update' });
  }
});

export default router;

