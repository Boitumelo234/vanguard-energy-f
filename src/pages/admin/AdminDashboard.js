// src/pages/admin/AdminDashboard.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
    Box, Container, Grid, Card, CardContent, Typography, Button,
    AppBar, Toolbar, IconButton, Menu, MenuItem, Paper, Table,
    TableBody, TableCell, TableContainer, TableHead, TableRow, Chip,
    CircularProgress, Tabs, Tab, TextField, Dialog, DialogTitle,
    DialogContent, DialogActions, LinearProgress, Alert
} from '@mui/material';
import MenuIcon               from '@mui/icons-material/Menu';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import PeopleIcon             from '@mui/icons-material/People';
import AssignmentIcon         from '@mui/icons-material/Assignment';
import AttachMoneyIcon        from '@mui/icons-material/AttachMoney';
import TrendingUpIcon         from '@mui/icons-material/TrendingUp';
import PersonAddIcon          from '@mui/icons-material/PersonAdd';
import RefreshIcon            from '@mui/icons-material/Refresh';
import {
    PieChart, Pie, Cell, Tooltip as RechartsTooltip,
    BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Legend
} from 'recharts';
import axios from 'axios';
import toast from 'react-hot-toast';

const PIE_COLORS = ['#f39c12', '#3498db', '#9b59b6', '#27ae60', '#e74c3c', '#2980b9'];

export default function AdminDashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [anchorEl, setAnchorEl]             = useState(null);
    const [loading, setLoading]               = useState(true);
    const [refreshing, setRefreshing]         = useState(false);
    const [stats, setStats]                   = useState(null);
    const [recentRequests, setRecentRequests] = useState([]);
    const [drivers, setDrivers]               = useState([]);
    const [tabValue, setTabValue]             = useState(0);
    const [openPricing, setOpenPricing]       = useState(false);
    const [openAddDriver, setOpenAddDriver]   = useState(false);
    const [newDriver, setNewDriver]           = useState({ phoneNumber: '', name: '' });
    const [pricingConfig, setPricingConfig]   = useState({
        fuelDelivery: { basePrice: 50, pricePerLiter: 15 },
        roadside:     { basePrice: 100, flatTire: 50, battery: 80, towing: 30 }
    });

    const fetchAll = useCallback(async (silent = false) => {
        if (!silent) setLoading(true); else setRefreshing(true);
        try {
            const [dashRes, reqRes, drvRes] = await Promise.all([
                axios.get('http://localhost:8080/api/admin/dashboard'),
                axios.get('http://localhost:8080/api/admin/requests?limit=10'),
                axios.get('http://localhost:8080/api/admin/drivers'),
            ]);
            setStats(dashRes.data);
            setRecentRequests(reqRes.data);
            setDrivers(drvRes.data);
        } catch {
            toast.error('Failed to load dashboard data');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => { fetchAll(); }, [fetchAll]);

    const handlePricingUpdate = async () => {
        try {
            await Promise.all([
                axios.post('http://localhost:8080/api/admin/pricing', {
                    serviceType: 'FUEL_DELIVERY', isActive: true,
                    basePrice: pricingConfig.fuelDelivery.basePrice,
                    pricePerLiter: pricingConfig.fuelDelivery.pricePerLiter,
                }),
                axios.post('http://localhost:8080/api/admin/pricing', {
                    serviceType: 'ROADSIDE_ASSISTANCE', isActive: true,
                    basePrice: pricingConfig.roadside.basePrice,
                    flatTireFee: pricingConfig.roadside.flatTire,
                    batteryServiceFee: pricingConfig.roadside.battery,
                    towingFeePerKm: pricingConfig.roadside.towing,
                }),
            ]);
            toast.success('Pricing updated successfully');
            setOpenPricing(false);
        } catch { toast.error('Failed to update pricing'); }
    };

    const handleCreateDriver = async () => {
        if (!newDriver.phoneNumber) { toast.error('Phone number required'); return; }
        try {
            await axios.post('http://localhost:8080/api/admin/drivers', newDriver);
            toast.success('Driver account created!');
            setOpenAddDriver(false);
            setNewDriver({ phoneNumber: '', name: '' });
            fetchAll(true);
        } catch (err) {
            toast.error(err.response?.data?.error || 'Failed to create driver');
        }
    };

    const handleToggleUserStatus = async (userId, currentStatus) => {
        const newStatus = currentStatus === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
        try {
            await axios.put(`http://localhost:8080/api/admin/users/${userId}/status`, { status: newStatus });
            toast.success(`User ${newStatus === 'ACTIVE' ? 'activated' : 'suspended'}`);
            fetchAll(true);
        } catch { toast.error('Failed to update user status'); }
    };

    const getStatusColor = (s) => ({
        PENDING: 'warning', ACCEPTED: 'info', EN_ROUTE: 'primary',
        IN_PROGRESS: 'secondary', COMPLETED: 'success', CANCELLED: 'error'
    })[s] || 'default';

    const pieData = stats?.requestsByStatus
        ? Object.entries(stats.requestsByStatus).map(([name, value]) => ({ name, value }))
        : [];

    const barData = stats?.revenueByServiceType
        ? Object.entries(stats.revenueByServiceType).map(([name, value]) => ({
            name: name === 'FUEL_DELIVERY' ? 'Fuel' : 'Roadside', revenue: value
        }))
        : [];

    if (loading) return (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
            <CircularProgress />
        </Box>
    );

    return (
        <Box sx={{ flexGrow: 1 }}>
            <AppBar position="static">
                <Toolbar>
                    <AdminPanelSettingsIcon sx={{ mr: 1 }} />
                    <Typography variant="h6" sx={{ flexGrow: 1 }}>Admin Dashboard</Typography>
                    <IconButton color="inherit" onClick={() => fetchAll(true)} disabled={refreshing}>
                        <RefreshIcon />
                    </IconButton>
                    <IconButton color="inherit" onClick={(e) => setAnchorEl(e.currentTarget)}><MenuIcon /></IconButton>
                    <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
                        <MenuItem onClick={() => { setAnchorEl(null); logout(); navigate('/login'); }}>Logout</MenuItem>
                    </Menu>
                </Toolbar>
                {refreshing && <LinearProgress sx={{ position: 'absolute', bottom: 0, left: 0, right: 0 }} />}
            </AppBar>

            <Container maxWidth="xl" sx={{ mt: 4, mb: 8 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                    <Typography variant="h4" fontWeight={700}>Welcome, {user?.name || 'Admin'}</Typography>
                    <Button variant="contained" startIcon={<PersonAddIcon />} onClick={() => setOpenAddDriver(true)}>
                        Add Driver
                    </Button>
                </Box>

                {/* KPI Cards */}
                {stats && (
                    <Grid container spacing={3} sx={{ mb: 4 }}>
                        {[
                            { icon: <AssignmentIcon />, value: stats.totalRequests,   label: 'Total Requests',  sub: `${stats.pendingRequests || 0} pending` },
                            { icon: <PeopleIcon />,    value: stats.activeDrivers,    label: 'Drivers Online',  sub: 'Ready for jobs' },
                            { icon: <PeopleIcon />,    value: stats.totalCustomers,   label: 'Customers',       sub: 'Active accounts' },
                            { icon: <AttachMoneyIcon />, value: `R${(stats.totalRevenueToday || 0).toFixed(2)}`, label: 'Revenue Today', sub: `Week: R${(stats.totalRevenueThisWeek || 0).toFixed(2)}` },
                            { icon: <TrendingUpIcon />, value: stats.completedToday,  label: 'Completed Today', sub: 'Jobs finished' },
                        ].map((card, i) => (
                            <Grid size={{ xs: 12, sm: 6, md: 2.4 }} key={i}>
                                <Card sx={{ height: '100%' }}>
                                    <CardContent>
                                        <Box sx={{ color: '#FF6B00', mb: 1 }}>{card.icon}</Box>
                                        <Typography variant="h4" fontWeight={700}>{card.value}</Typography>
                                        <Typography variant="body2" color="text.secondary">{card.label}</Typography>
                                        <Typography variant="caption" color="primary">{card.sub}</Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>
                )}

                {/* Charts */}
                <Grid container spacing={3} sx={{ mb: 3 }}>
                    <Grid size={{ xs: 12, md: 5 }}>
                        <Card sx={{ p: 2 }}>
                            <Typography variant="h6" fontWeight={700} gutterBottom>Requests by Status</Typography>
                            {pieData.length > 0 ? (
                                <ResponsiveContainer width="100%" height={220}>
                                    <PieChart>
                                        <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80}
                                             label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                                            {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                                        </Pie>
                                        <RechartsTooltip />
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <Box sx={{ height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Typography color="text.secondary">No data yet</Typography>
                                </Box>
                            )}
                        </Card>
                    </Grid>

                    <Grid size={{ xs: 12, md: 7 }}>
                        <Card sx={{ p: 2 }}>
                            <Typography variant="h6" fontWeight={700} gutterBottom>Revenue by Type (This Week)</Typography>
                            {barData.length > 0 ? (
                                <ResponsiveContainer width="100%" height={220}>
                                    <BarChart data={barData}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="name" />
                                        <YAxis tickFormatter={(v) => `R${v}`} />
                                        <RechartsTooltip formatter={(v) => [`R${v.toFixed(2)}`, 'Revenue']} />
                                        <Legend />
                                        <Bar dataKey="revenue" fill="#6B7A2A" radius={[6, 6, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            ) : (
                                <Box sx={{ height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Typography color="text.secondary">No revenue data yet</Typography>
                                </Box>
                            )}
                        </Card>
                    </Grid>
                </Grid>

                {/* Tabs */}
                <Paper sx={{ borderRadius: 3, overflow: 'hidden' }}>
                    <Tabs value={tabValue} onChange={(_, v) => setTabValue(v)}
                          sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}>
                        <Tab label="Recent Requests" />
                        <Tab label="Driver Management" />
                        <Tab label="Settings" />
                    </Tabs>

                    {tabValue === 0 && (
                        <TableContainer>
                            <Table>
                                <TableHead>
                                    <TableRow sx={{ '& th': { fontWeight: 700 } }}>
                                        <TableCell>ID</TableCell><TableCell>Type</TableCell>
                                        <TableCell>Customer</TableCell><TableCell>Driver</TableCell>
                                        <TableCell>Status</TableCell><TableCell>Price</TableCell><TableCell>Date</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {recentRequests.length === 0 ? (
                                        <TableRow><TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                                            <Typography color="text.secondary">No requests yet</Typography>
                                        </TableCell></TableRow>
                                    ) : recentRequests.map((req) => (
                                        <TableRow key={req.id} hover>
                                            <TableCell>#{req.id}</TableCell>
                                            <TableCell>{req.requestType === 'FUEL_DELIVERY' ? '⛽ Fuel' : '🔧 Roadside'}</TableCell>
                                            <TableCell>{req.customer?.phoneNumber || 'N/A'}</TableCell>
                                            <TableCell>{req.driver?.name || req.driver?.phoneNumber || <Chip label="Unassigned" size="small" />}</TableCell>
                                            <TableCell><Chip label={req.status} color={getStatusColor(req.status)} size="small" /></TableCell>
                                            <TableCell>R{(req.estimatedPrice || 0).toFixed(2)}</TableCell>
                                            <TableCell>{new Date(req.requestedAt).toLocaleDateString('en-ZA')}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )}

                    {tabValue === 1 && (
                        <TableContainer>
                            <Table>
                                <TableHead>
                                    <TableRow sx={{ '& th': { fontWeight: 700 } }}>
                                        <TableCell>ID</TableCell><TableCell>Name</TableCell><TableCell>Phone</TableCell>
                                        <TableCell>Status</TableCell><TableCell>Online</TableCell><TableCell>Actions</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {drivers.length === 0 ? (
                                        <TableRow><TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                                            <Typography color="text.secondary">No drivers yet</Typography>
                                            <Button sx={{ mt: 1 }} onClick={() => setOpenAddDriver(true)} startIcon={<PersonAddIcon />}>
                                                Add First Driver
                                            </Button>
                                        </TableCell></TableRow>
                                    ) : drivers.map((drv) => (
                                        <TableRow key={drv.id} hover>
                                            <TableCell>#{drv.id}</TableCell>
                                            <TableCell>{drv.name || '—'}</TableCell>
                                            <TableCell>{drv.phoneNumber}</TableCell>
                                            <TableCell>
                                                <Chip label={drv.status || 'ACTIVE'} color={drv.status === 'ACTIVE' ? 'success' : 'error'} size="small" />
                                            </TableCell>
                                            <TableCell>
                                                <Chip label={drv.isOnline ? 'Online' : 'Offline'} color={drv.isOnline ? 'success' : 'default'} size="small" />
                                            </TableCell>
                                            <TableCell>
                                                <Button size="small" color={drv.status === 'ACTIVE' ? 'error' : 'success'} variant="outlined"
                                                        onClick={() => handleToggleUserStatus(drv.id, drv.status)}>
                                                    {drv.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )}

                    {tabValue === 2 && (
                        <Box sx={{ p: 3 }}>
                            <Alert severity="info" sx={{ mb: 3 }}>Pricing changes apply immediately to all new requests.</Alert>
                            <Typography variant="h6" gutterBottom>Pricing Configuration</Typography>
                            <Button variant="contained" onClick={() => setOpenPricing(true)}>Update Pricing</Button>
                        </Box>
                    )}
                </Paper>
            </Container>

            {/* Pricing Dialog */}
            <Dialog open={openPricing} onClose={() => setOpenPricing(false)} maxWidth="md" fullWidth>
                <DialogTitle>Update Pricing Configuration</DialogTitle>
                <DialogContent>
                    <Typography variant="subtitle1" fontWeight={700} sx={{ mt: 2, mb: 1 }}>⛽ Fuel Delivery</Typography>
                    <Grid container spacing={2}>
                        <Grid size={6}>
                            <TextField fullWidth label="Base Price (R)" type="number" value={pricingConfig.fuelDelivery.basePrice}
                                       onChange={(e) => setPricingConfig(p => ({ ...p, fuelDelivery: { ...p.fuelDelivery, basePrice: parseFloat(e.target.value) } }))} />
                        </Grid>
                        <Grid size={6}>
                            <TextField fullWidth label="Price per Liter (R)" type="number" value={pricingConfig.fuelDelivery.pricePerLiter}
                                       onChange={(e) => setPricingConfig(p => ({ ...p, fuelDelivery: { ...p.fuelDelivery, pricePerLiter: parseFloat(e.target.value) } }))} />
                        </Grid>
                    </Grid>
                    <Typography variant="subtitle1" fontWeight={700} sx={{ mt: 3, mb: 1 }}>🔧 Roadside Assistance</Typography>
                    <Grid container spacing={2}>
                        {[
                            { key: 'basePrice', label: 'Base Price (R)' },
                            { key: 'flatTire',  label: 'Flat Tire Fee (R)' },
                            { key: 'battery',   label: 'Battery Service (R)' },
                            { key: 'towing',    label: 'Towing per km (R)' },
                        ].map(({ key, label }) => (
                            <Grid size={6} key={key}>
                                <TextField fullWidth label={label} type="number" value={pricingConfig.roadside[key]}
                                           onChange={(e) => setPricingConfig(p => ({ ...p, roadside: { ...p.roadside, [key]: parseFloat(e.target.value) } }))} />
                            </Grid>
                        ))}
                    </Grid>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenPricing(false)}>Cancel</Button>
                    <Button onClick={handlePricingUpdate} variant="contained">Save Changes</Button>
                </DialogActions>
            </Dialog>

            {/* Add Driver Dialog */}
            <Dialog open={openAddDriver} onClose={() => setOpenAddDriver(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Add New Driver</DialogTitle>
                <DialogContent>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
                        <TextField label="Phone Number" value={newDriver.phoneNumber} fullWidth
                                   onChange={(e) => setNewDriver(p => ({ ...p, phoneNumber: e.target.value }))}
                                   placeholder="07xxxxxxxx" />
                        <TextField label="Full Name" value={newDriver.name} fullWidth
                                   onChange={(e) => setNewDriver(p => ({ ...p, name: e.target.value }))} />
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenAddDriver(false)}>Cancel</Button>
                    <Button onClick={handleCreateDriver} variant="contained">Create Driver</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
