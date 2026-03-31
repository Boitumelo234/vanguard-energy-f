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
    Fab
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import AddIcon from '@mui/icons-material/Add';
import LocalGasStationIcon from '@mui/icons-material/LocalGasStation';
import BuildIcon from '@mui/icons-material/Build';
import HistoryIcon from '@mui/icons-material/History';
import axios from 'axios';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

function CustomerDashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [anchorEl, setAnchorEl] = useState(null);
    const [recentRequests, setRecentRequests] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchRecentRequests();
    }, []);

    const fetchRecentRequests = async () => {
        try {
            const response = await axios.get('http://localhost:8080/api/requests/customer');
            setRecentRequests(response.data.slice(0, 5));
        } catch (error) {
            console.error('Failed to fetch requests:', error);
            toast.error('Failed to load requests');
        } finally {
            setLoading(false);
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
            default: return 'default';
        }
    };

    return (
        <Box sx={{ flexGrow: 1 }}>
            <AppBar position="static" color="primary">
                <Toolbar>
                    <Typography variant="h6" sx={{ flexGrow: 1 }}>
                        Vanguard Energy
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
                    Welcome back, {user?.phoneNumber}
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
                    Quick roadside assistance and fuel delivery at your fingertips
                </Typography>

                <Grid container spacing={3}>
                    {/* Service Cards */}
                    <Grid item xs={12} md={6}>
                        <Card sx={{ cursor: 'pointer', transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-4px)' } }}>
                            <CardContent sx={{ textAlign: 'center', py: 4 }}>
                                <LocalGasStationIcon sx={{ fontSize: 48, color: '#FF6B00', mb: 2 }} />
                                <Typography variant="h5" gutterBottom>
                                    Fuel Delivery
                                </Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                    Get fuel delivered to your location
                                </Typography>
                                <Button
                                    variant="contained"
                                    onClick={() => navigate('/customer/request', { state: { type: 'FUEL_DELIVERY' } })}
                                >
                                    Request Fuel
                                </Button>
                            </CardContent>
                        </Card>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <Card sx={{ cursor: 'pointer', transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-4px)' } }}>
                            <CardContent sx={{ textAlign: 'center', py: 4 }}>
                                <BuildIcon sx={{ fontSize: 48, color: '#FF6B00', mb: 2 }} />
                                <Typography variant="h5" gutterBottom>
                                    Roadside Assistance
                                </Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                    Flat tire, battery, towing, and more
                                </Typography>
                                <Button
                                    variant="contained"
                                    onClick={() => navigate('/customer/request', { state: { type: 'ROADSIDE_ASSISTANCE' } })}
                                >
                                    Get Help
                                </Button>
                            </CardContent>
                        </Card>
                    </Grid>

                    {/* Recent Requests */}
                    <Grid item xs={12}>
                        <Card>
                            <CardContent>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                    <Typography variant="h6">
                                        Recent Requests
                                    </Typography>
                                    <Button
                                        variant="text"
                                        onClick={() => navigate('/customer/history')}
                                    >
                                        View All
                                    </Button>
                                </Box>
                                <Divider sx={{ mb: 2 }} />

                                {loading ? (
                                    <Typography>Loading...</Typography>
                                ) : recentRequests.length === 0 ? (
                                    <Typography color="text.secondary">No recent requests</Typography>
                                ) : (
                                    <List>
                                        {recentRequests.map((request, index) => (
                                            <React.Fragment key={request.id}>
                                                <ListItem>
                                                    <ListItemText
                                                        primary={
                                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                                <Typography variant="body1">
                                                                    {request.requestType === 'FUEL_DELIVERY' ? 'Fuel Delivery' : 'Roadside Assistance'}
                                                                </Typography>
                                                                <Chip
                                                                    label={request.status}
                                                                    color={getStatusColor(request.status)}
                                                                    size="small"
                                                                />
                                                            </Box>
                                                        }
                                                        secondary={
                                                            <>
                                                                <Typography variant="caption" display="block">
                                                                    {format(new Date(request.requestedAt), 'PPP p')}
                                                                </Typography>
                                                                {request.estimatedPrice && (
                                                                    <Typography variant="body2" color="primary">
                                                                        R{request.estimatedPrice.toFixed(2)}
                                                                    </Typography>
                                                                )}
                                                            </>
                                                        }
                                                    />
                                                </ListItem>
                                                {index < recentRequests.length - 1 && <Divider />}
                                            </React.Fragment>
                                        ))}
                                    </List>
                                )}
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>

                <Fab
                    color="primary"
                    sx={{ position: 'fixed', bottom: 16, right: 16 }}
                    onClick={() => navigate('/customer/request')}
                >
                    <AddIcon />
                </Fab>
            </Container>
        </Box>
    );
}

export default CustomerDashboard;