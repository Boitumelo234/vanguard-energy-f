import React, { useState, useEffect } from 'react';
import {
    Box,
    Container,
    Typography,
    AppBar,
    Toolbar,
    IconButton,
    Card,
    CardContent,
    Button,
    Chip,
    CircularProgress,
    Alert,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';

function JobAlerts() {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedJob, setSelectedJob] = useState(null);
    const [openDialog, setOpenDialog] = useState(false);
    const [accepting, setAccepting] = useState(false);
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        fetchJobs();
        // Poll for new jobs every 30 seconds
        const interval = setInterval(fetchJobs, 30000);
        return () => clearInterval(interval);
    }, []);

    const fetchJobs = async () => {
        try {
            const response = await axios.get('http://localhost:8080/api/driver/jobs/available');
            setJobs(response.data);
        } catch (error) {
            console.error('Failed to fetch jobs:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAcceptJob = async () => {
        setAccepting(true);
        try {
            await axios.post(`http://localhost:8080/api/driver/jobs/${selectedJob.id}/accept`);
            toast.success('Job accepted successfully!');
            setOpenDialog(false);
            fetchJobs(); // Refresh the list
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to accept job');
        } finally {
            setAccepting(false);
        }
    };

    const handleViewJob = (job) => {
        setSelectedJob(job);
        setOpenDialog(true);
    };

    const getJobTypeIcon = (type) => {
        return type === 'FUEL_DELIVERY' ? '⛽' : '🔧';
    };

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box>
            <AppBar position="static">
                <Toolbar>
                    <IconButton edge="start" color="inherit" onClick={() => navigate('/driver/dashboard')}>
                        <ArrowBackIcon />
                    </IconButton>
                    <Typography variant="h6" sx={{ flexGrow: 1 }}>
                        Available Jobs
                    </Typography>
                    <Button color="inherit" onClick={fetchJobs}>
                        Refresh
                    </Button>
                </Toolbar>
            </AppBar>

            <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
                <Typography variant="h4" gutterBottom>
                    Job Alerts
                </Typography>

                {jobs.length === 0 ? (
                    <Alert severity="info" sx={{ mt: 2 }}>
                        No jobs available at the moment. Check back soon!
                    </Alert>
                ) : (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        {jobs.map((job) => (
                            <Card key={job.id} sx={{ cursor: 'pointer', '&:hover': { boxShadow: 6 } }}>
                                <CardContent>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <Typography variant="h6">
                                                {getJobTypeIcon(job.requestType)} {job.requestType === 'FUEL_DELIVERY' ? 'Fuel Delivery' : 'Roadside Assistance'}
                                            </Typography>
                                            <Chip label="New" color="error" size="small" />
                                        </Box>
                                        <Typography variant="caption" color="text.secondary">
                                            {formatDistanceToNow(new Date(job.requestedAt), { addSuffix: true })}
                                        </Typography>
                                    </Box>

                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                        <LocationOnIcon fontSize="small" color="action" />
                                        <Typography variant="body2" color="text.secondary">
                                            {job.address || 'Location provided'}
                                        </Typography>
                                    </Box>

                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                        <DirectionsCarIcon fontSize="small" color="action" />
                                        <Typography variant="body2" color="text.secondary">
                                            {job.vehicleType || 'Vehicle details available'}
                                        </Typography>
                                    </Box>

                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                                        <AttachMoneyIcon fontSize="small" color="action" />
                                        <Typography variant="h6" color="primary">
                                            R{job.estimatedPrice?.toFixed(2) || '0.00'}
                                        </Typography>
                                    </Box>

                                    <Button
                                        variant="contained"
                                        fullWidth
                                        onClick={() => handleViewJob(job)}
                                    >
                                        View Details & Accept
                                    </Button>
                                </CardContent>
                            </Card>
                        ))}
                    </Box>
                )}
            </Container>

            {/* Job Details Dialog */}
            <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
                {selectedJob && (
                    <>
                        <DialogTitle>
                            Job Details
                            <Chip
                                label="Available"
                                color="success"
                                size="small"
                                sx={{ ml: 2 }}
                            />
                        </DialogTitle>
                        <DialogContent>
                            <Typography variant="body2" gutterBottom>
                                <strong>Service Type:</strong> {selectedJob.requestType === 'FUEL_DELIVERY' ? 'Fuel Delivery' : 'Roadside Assistance'}
                            </Typography>

                            <Typography variant="body2" gutterBottom>
                                <strong>Customer:</strong> {selectedJob.customerName || 'Anonymous'}
                            </Typography>

                            <Typography variant="body2" gutterBottom>
                                <strong>Location:</strong> {selectedJob.address}
                            </Typography>

                            {selectedJob.vehicleType && (
                                <Typography variant="body2" gutterBottom>
                                    <strong>Vehicle:</strong> {selectedJob.vehicleType} - {selectedJob.licensePlate || 'N/A'}
                                </Typography>
                            )}

                            {selectedJob.fuelType && (
                                <Typography variant="body2" gutterBottom>
                                    <strong>Fuel Required:</strong> {selectedJob.fuelType} - {selectedJob.fuelQuantity} Liters
                                </Typography>
                            )}

                            {selectedJob.issueType && (
                                <Typography variant="body2" gutterBottom>
                                    <strong>Issue:</strong> {selectedJob.issueType}
                                </Typography>
                            )}

                            {selectedJob.notes && (
                                <Typography variant="body2" gutterBottom>
                                    <strong>Additional Notes:</strong> {selectedJob.notes}
                                </Typography>
                            )}

                            <Typography variant="body2" gutterBottom>
                                <strong>Requested:</strong> {new Date(selectedJob.requestedAt).toLocaleString()}
                            </Typography>

                            <Alert severity="info" sx={{ mt: 2 }}>
                                <strong>Estimated Earnings:</strong> R{selectedJob.estimatedPrice?.toFixed(2) || '0.00'}
                            </Alert>
                        </DialogContent>
                        <DialogActions>
                            <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
                            <Button
                                onClick={handleAcceptJob}
                                variant="contained"
                                disabled={accepting}
                            >
                                {accepting ? <CircularProgress size={24} /> : 'Accept Job'}
                            </Button>
                        </DialogActions>
                    </>
                )}
            </Dialog>
        </Box>
    );
}

export default JobAlerts;