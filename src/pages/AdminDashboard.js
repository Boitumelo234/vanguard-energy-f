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
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Chip,
    CircularProgress,
    Tabs,
    Tab,
    TextField,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import PeopleIcon from '@mui/icons-material/People';
import AssignmentIcon from '@mui/icons-material/Assignment';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import axios from 'axios';
import toast from 'react-hot-toast';

function AdminDashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [anchorEl, setAnchorEl] = useState(null);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState(null);
    const [recentRequests, setRecentRequests] = useState([]);
    const [drivers, setDrivers] = useState([]);
    const [tabValue, setTabValue] = useState(0);
    const [openPricingDialog, setOpenPricingDialog] = useState(false);
    const [pricingConfig, setPricingConfig] = useState({
        fuelDelivery: { basePrice: 50, pricePerLiter: 15 },
        roadside: { basePrice: 100, flatTire: 50, battery: 80, towing: 30 }
    });

    useEffect(() => {
        fetchDashboardData();
        fetchRecentRequests();
        fetchDrivers();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const response = await axios.get('http://localhost:8080/api/admin/dashboard');
            setStats(response.data);
        } catch (error) {
            console.error('Failed to fetch stats:', error);
            toast.error('Failed to load dashboard data');
        }
    };

    const fetchRecentRequests = async () => {
        try {
            const response = await axios.get('http://localhost:8080/api/admin/requests?limit=10');
            setRecentRequests(response.data);
        } catch (error) {
            console.error('Failed to fetch requests:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchDrivers = async () => {
        try {
            const response = await axios.get('http://localhost:8080/api/admin/drivers');
            setDrivers(response.data);
        } catch (error) {
            console.error('Failed to fetch drivers:', error);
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

    const handleTabChange = (event, newValue) => {
        setTabValue(newValue);
    };

    const handlePricingUpdate = async () => {
        try {
            // Update pricing via API
            toast.success('Pricing updated successfully');
            setOpenPricingDialog(false);
        } catch (error) {
            toast.error('Failed to update pricing');
        }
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
                    <AdminPanelSettingsIcon sx={{ mr: 2 }} />
                    <Typography variant="h6" sx={{ flexGrow: 1 }}>
                        Admin Dashboard
                    </Typography>
                    <IconButton color="inherit" onClick={handleMenuOpen}>
                        <MenuIcon />
                    </IconButton>
                    <Menu
                        anchorEl={anchorEl}
                        open={Boolean(anchorEl)}
                        onClose={handleMenuClose}
                    >
                        <MenuItem onClick={handleLogout}>Logout</MenuItem>
                    </Menu>
                </Toolbar>
            </AppBar>

            <Container maxWidth="lg" sx={{ mt: 4, mb: 8 }}>
                <Typography variant="h4" gutterBottom>
                    Welcome, Admin {user?.name || user?.phoneNumber}
                </Typography>

                {/* Stats Cards */}
                {stats && (
                    <Grid container spacing={3} sx={{ mb: 4 }}>
                        <Grid item xs={12} sm={6} md={3}>
                            <Card>
                                <CardContent>
                                    <AssignmentIcon sx={{ fontSize: 40, color: '#FF6B00', mb: 1 }} />
                                    <Typography variant="h4">{stats.totalRequests}</Typography>
                                    <Typography variant="body2" color="text.secondary">Total Requests</Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <Card>
                                <CardContent>
                                    <PeopleIcon sx={{ fontSize: 40, color: '#FF6B00', mb: 1 }} />
                                    <Typography variant="h4">{stats.activeDrivers}</Typography>
                                    <Typography variant="body2" color="text.secondary">Active Drivers</Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <Card>
                                <CardContent>
                                    <PeopleIcon sx={{ fontSize: 40, color: '#FF6B00', mb: 1 }} />
                                    <Typography variant="h4">{stats.totalCustomers}</Typography>
                                    <Typography variant="body2" color="text.secondary">Total Customers</Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <Card>
                                <CardContent>
                                    <AttachMoneyIcon sx={{ fontSize: 40, color: '#FF6B00', mb: 1 }} />
                                    <Typography variant="h4">R{stats.totalRevenueToday?.toFixed(2) || 0}</Typography>
                                    <Typography variant="body2" color="text.secondary">Revenue Today</Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                    </Grid>
                )}

                {/* Tabs */}
                <Paper sx={{ width: '100%', mb: 2 }}>
                    <Tabs value={tabValue} onChange={handleTabChange}>
                        <Tab label="Recent Requests" />
                        <Tab label="Drivers" />
                        <Tab label="Settings" />
                    </Tabs>

                    {/* Recent Requests Tab */}
                    {tabValue === 0 && (
                        <TableContainer>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>ID</TableCell>
                                        <TableCell>Type</TableCell>
                                        <TableCell>Customer</TableCell>
                                        <TableCell>Status</TableCell>
                                        <TableCell>Price</TableCell>
                                        <TableCell>Date</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {recentRequests.map((request) => (
                                        <TableRow key={request.id}>
                                            <TableCell>#{request.id}</TableCell>
                                            <TableCell>{request.requestType === 'FUEL_DELIVERY' ? 'Fuel' : 'Roadside'}</TableCell>
                                            <TableCell>{request.customer?.phoneNumber || 'N/A'}</TableCell>
                                            <TableCell>
                                                <Chip label={request.status} color={getStatusColor(request.status)} size="small" />
                                            </TableCell>
                                            <TableCell>R{request.estimatedPrice?.toFixed(2) || '0'}</TableCell>
                                            <TableCell>{new Date(request.requestedAt).toLocaleDateString()}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )}

                    {/* Drivers Tab */}
                    {tabValue === 1 && (
                        <TableContainer>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>ID</TableCell>
                                        <TableCell>Phone Number</TableCell>
                                        <TableCell>Name</TableCell>
                                        <TableCell>Status</TableCell>
                                        <TableCell>Online</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {drivers.map((driver) => (
                                        <TableRow key={driver.id}>
                                            <TableCell>#{driver.id}</TableCell>
                                            <TableCell>{driver.phoneNumber}</TableCell>
                                            <TableCell>{driver.name || 'N/A'}</TableCell>
                                            <TableCell>
                                                <Chip label={driver.status} color={driver.status === 'ACTIVE' ? 'success' : 'error'} size="small" />
                                            </TableCell>
                                            <TableCell>
                                                <Chip label={driver.isOnline ? 'Online' : 'Offline'} color={driver.isOnline ? 'success' : 'default'} size="small" />
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )}

                    {/* Settings Tab */}
                    {tabValue === 2 && (
                        <Box sx={{ p: 3 }}>
                            <Typography variant="h6" gutterBottom>Pricing Configuration</Typography>
                            <Button variant="contained" onClick={() => setOpenPricingDialog(true)}>
                                Update Pricing
                            </Button>
                        </Box>
                    )}
                </Paper>
            </Container>

            {/* Pricing Dialog */}
            <Dialog open={openPricingDialog} onClose={() => setOpenPricingDialog(false)} maxWidth="md" fullWidth>
                <DialogTitle>Update Pricing Configuration</DialogTitle>
                <DialogContent>
                    <Typography variant="subtitle1" gutterBottom sx={{ mt: 2 }}>Fuel Delivery</Typography>
                    <Grid container spacing={2}>
                        <Grid item xs={6}>
                            <TextField
                                fullWidth
                                label="Base Price (R)"
                                type="number"
                                value={pricingConfig.fuelDelivery.basePrice}
                                onChange={(e) => setPricingConfig({
                                    ...pricingConfig,
                                    fuelDelivery: { ...pricingConfig.fuelDelivery, basePrice: parseFloat(e.target.value) }
                                })}
                            />
                        </Grid>
                        <Grid item xs={6}>
                            <TextField
                                fullWidth
                                label="Price per Liter (R)"
                                type="number"
                                value={pricingConfig.fuelDelivery.pricePerLiter}
                                onChange={(e) => setPricingConfig({
                                    ...pricingConfig,
                                    fuelDelivery: { ...pricingConfig.fuelDelivery, pricePerLiter: parseFloat(e.target.value) }
                                })}
                            />
                        </Grid>
                    </Grid>

                    <Typography variant="subtitle1" gutterBottom sx={{ mt: 3 }}>Roadside Assistance</Typography>
                    <Grid container spacing={2}>
                        <Grid item xs={6}>
                            <TextField
                                fullWidth
                                label="Base Price (R)"
                                type="number"
                                value={pricingConfig.roadside.basePrice}
                                onChange={(e) => setPricingConfig({
                                    ...pricingConfig,
                                    roadside: { ...pricingConfig.roadside, basePrice: parseFloat(e.target.value) }
                                })}
                            />
                        </Grid>
                        <Grid item xs={6}>
                            <TextField
                                fullWidth
                                label="Flat Tire Fee (R)"
                                type="number"
                                value={pricingConfig.roadside.flatTire}
                                onChange={(e) => setPricingConfig({
                                    ...pricingConfig,
                                    roadside: { ...pricingConfig.roadside, flatTire: parseFloat(e.target.value) }
                                })}
                            />
                        </Grid>
                        <Grid item xs={6}>
                            <TextField
                                fullWidth
                                label="Battery Service Fee (R)"
                                type="number"
                                value={pricingConfig.roadside.battery}
                                onChange={(e) => setPricingConfig({
                                    ...pricingConfig,
                                    roadside: { ...pricingConfig.roadside, battery: parseFloat(e.target.value) }
                                })}
                            />
                        </Grid>
                        <Grid item xs={6}>
                            <TextField
                                fullWidth
                                label="Towing Fee per km (R)"
                                type="number"
                                value={pricingConfig.roadside.towing}
                                onChange={(e) => setPricingConfig({
                                    ...pricingConfig,
                                    roadside: { ...pricingConfig.roadside, towing: parseFloat(e.target.value) }
                                })}
                            />
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenPricingDialog(false)}>Cancel</Button>
                    <Button onClick={handlePricingUpdate} variant="contained">Save Changes</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}

export default AdminDashboard;