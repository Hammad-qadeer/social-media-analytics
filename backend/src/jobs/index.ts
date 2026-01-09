import { startEngagementSimulator } from './engagement.job';

// Start all background jobs
export const startJobs = (): void => {
    console.log('🚀 Starting background jobs...');

    // Start engagement simulator
    startEngagementSimulator();

    console.log('✅ All background jobs started');
};
