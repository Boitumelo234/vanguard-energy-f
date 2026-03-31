import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    Box,
    Container,
    Grid,
    Card,
    CardContent,
    Typography,
    Button,
    AppBar,
    Toolbar,
    IconButton,
    Menu,
    MenuItem,
    Chip,
    List,
    ListItem,
    ListItemText,
    Divider,
    Paper,
    Switch,
    FormControlLabel,
    CircularProgress
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import WorkIcon from '@mui/icons-material/Work';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import axios from 'axios';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

function DriverDashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [anchorEl, setAnchorEl] = useState(null);
    const [stats, setStats] = useState({
        jobsToday: 0,
        earningsToday: 0,
        earningsThisWeek: 0,
        isOnline: false
    });
    const [recentJobs, setRecentJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updatingShift, setUpdatingShift] = useState(false);

    useEffect(() => {
        fetchDashboardData();
        fetchRecentJobs();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const response = await axios.get('http://localhost:8080/api/driver/stats');
            setStats(response.data);
        } catch (error) {
            console.error('Failed to fetch stats:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchRecentJobs = async () => {
        try {
            const response = await axios.get('http://localhost:8080/api/driver/jobs');
            setRecentJobs(response.data.slice(0, 5));
        } catch (error) {
            console.error('Failed to fetch jobs:', error);
        }
    };

    const handleShiftToggle = async () => {
        setUpdatingShift(true);
        try {
            if (stats.isOnline) {
                await axios.post('http://localhost:8080/api/driver/shift/end');
                toast.success('Shift ended');
            } else {
                await axios.post('http://localhost:8080/api/driver/shift/start');
                toast.success('Shift started');
            }
            fetchDashboardData();
        } catch (error) {
            toast.error('Failed to update shift status');
        } finally {
            setUpdatingShift(false);
        }
    };

    const handleMenuOpen = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
    };

    const handleLogout = () => {
        handleMenuClose();
        logout();
        navigate('/login');
    };

    const getStatusColor = (status) => {
        switch(status) {
            case 'PENDING': return 'warning';
            case 'ACCEPTED': return 'info';
            case 'EN_ROUTE': return 'primary';
            case 'IN_PROGRESS': return 'secondary';
            case 'COMPLETED': return 'success';
            case 'CANCELLED': return 'error';
            default: return 'default';
        }
    };

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box sx={{ flexGrow: 1 }}>
            <AppBar position="static" color="primary">
                <Toolbar>
                    <DirectionsCarIcon sx={{ mr: 2 }} />
                    <Typography variant="h6" sx={{ flexGrow: 1 }}>
                        Driver Portal
                    </Typography>
                    <IconButton color="inherit" onClick={handleMenuOpen}>
                        <MenuIcon />
                    </IconButton>
                    <Menu
                        anchorEl={anchorEl}
                        open={Boolean(anchorEl)}
                        onClose={handleMenuClose}
                    >
                        <MenuItem onClick={() => { handleMenuClose(); navigate('/driver/earnings'); }}>
                            Earnings
                        </MenuItem>
                        <MenuItem onClick={handleLogout}>Logout</MenuItem>
                    </Menu>
                </Toolbar>
            </AppBar>

            <Container maxWidth="lg" sx={{ mt: 4, mb: 8 }}>
                <Typography variant="h4" gutterBottom>
                    Welcome, {user?.name || user?.phoneNumber}
                </Typography>

                <Paper sx={{ p: 2, mb: 3, bgcolor: stats.isOnline ? '#e8f5e9' : '#ffebee' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Box>
                            <Typography variant="body1">
                                {stats.isOnline ? 'You are online and available for jobs' : 'You are offline'}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                {stats.isOnline ? 'You will receive job alerts' : 'Start your shift to receive jobs'}
                            </Typography>
                        </Box>
                        <FormControlLabel
                            control={
                                <Switch
                                    checked={stats.isOnline}
                                    onChange={handleShiftToggle}
                                    disabled={updatingShift}
                                    color="primary"
                                />
                            }
                            label={stats.isOnline ? 'Online' : 'Offline'}
                        />
                    </Box>
                </Paper>

                <Grid container spacing={3} sx={{ mb: 4 }}>
                    <Grid item xs={12} md={4}>
                        <Card>
                            <CardContent>
                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                    <WorkIcon sx={{ fontSize: 40, color: '#FF6B00', mr: 2 }} />
                                    <Typography variant="h6">Jobs Today</Typography>
                                </Box>
                                <Typography variant="h3">{stats.jobsToday}</Typography>
                                <Typography variant="body2" color="text.secondary">
                                    Completed jobs
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <Card>
                            <CardContent>
                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                    <AttachMoneyIcon sx={{ fontSize: 40, color: '#FF6B00', mr: 2 }} />
                                    <Typography variant="h6">Today's Earnings</Typography>
                                </Box>
                                <Typography variant="h3">R{stats.earningsToday.toFixed(2)}</Typography>
                                <Typography variant="body2" color="text.secondary">
                                    This week: R{stats.earningsThisWeek.toFixed(2)}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <Card>
                            <CardContent>
                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                    <LocationOnIcon sx={{ fontSize: 40, color: '#FF6B00', mr: 2 }} />
                                    <Typography variant="h6">Available Jobs</Typography>
                                </Box>
                                <Button
                                    variant="contained"
                                    fullWidth
                                    onClick={() => navigate('/driver/jobs')}
                                    disabled={!stats.isOnline}
                                >
                                    View Available Jobs
                                </Button>
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>

                {/* Recent Jobs */}
                <Card>
                    <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                            <Typography variant="h6">
                                Recent Jobs
                            </Typography>
                            <Button variant="text" onClick={() => navigate('/driver/jobs')}>
                                View All
                            </Button>
                        </Box>
                        <Divider sx={{ mb: 2 }} />

                        {recentJobs.length === 0 ? (
                            <Typography color="text.secondary" align="center">
                                No jobs yet
                            </Typography>
                        ) : (
                            <List>
                                {recentJobs.map((job, index) => (
                                    <React.Fragment key={job.id}>
                                        <ListItem>
                                            <ListItemText
                                                primary={
                                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                        <Typography variant="body1">
                                                            {job.requestType === 'FUEL_DELIVERY' ? 'Fuel Delivery' : 'Roadside Assistance'}
                                                        </Typography>
                                                        <Chip
                                                            label={job.status}
                                                            color={getStatusColor(job.status)}
                                                            size="small"
                                                        />
                                                    </Box>
                                                }
                                                secondary={
                                                    <>
                                                        <Typography variant="caption" display="block">
                                                            {format(new Date(job.requestedAt), 'PPP p')}
                                                        </Typography>
                                                        {job.address && (
                                                            <Typography variant="caption" display="block">
                                                                {job.address.substring(0, 50)}...
                                                            </Typography>
                                                        )}
                                                        {job.estimatedPrice && (
                                                            <Typography variant="body2" color="primary">
                                                                R{job.estimatedPrice.toFixed(2)}
                                                            </Typography>
                                                        )}
                                                    </>
                                                }
                                            />
                                        </ListItem>
                                        {index < recentJobs.length - 1 && <Divider />}
                                    </React.Fragment>
                                ))}
                            </List>
                        )}
                    </CardContent>
                </Card>
            </Container>
        </Box>
    );
}

export default DriverDashboard;