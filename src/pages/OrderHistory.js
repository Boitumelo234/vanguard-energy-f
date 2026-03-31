import React, { useState, useEffect } from 'react';
import {
    Box,
    Container,
    Typography,
    AppBar,
    Toolbar,
    IconButton,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Chip,
    CircularProgress,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Rating
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import toast from 'react-hot-toast';


function OrderHistory() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [openDialog, setOpenDialog] = useState(false);
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const response = await axios.get('http://localhost:8080/api/requests/customer');
            setOrders(response.data);
        } catch (error) {
            console.error('Failed to fetch orders:', error);
            toast.error('Failed to load order history');
        } finally {
            setLoading(false);
        }
    };

    const handleViewDetails = (order) => {
        setSelectedOrder(order);
        setOpenDialog(true);
    };

    const handleRateService = async (rating) => {
        try {
            // Submit rating via API
            toast.success('Thank you for your feedback!');
            setOpenDialog(false);
        } catch (error) {
            toast.error('Failed to submit rating');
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
        <Box>
            <AppBar position="static">
                <Toolbar>
                    <IconButton edge="start" color="inherit" onClick={() => navigate('/customer/dashboard')}>
                        <ArrowBackIcon />
                    </IconButton>
                    <Typography variant="h6" sx={{ flexGrow: 1 }}>
                        Order History
                    </Typography>
                </Toolbar>
            </AppBar>

            <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
                <Typography variant="h4" gutterBottom>
                    Your Orders
                </Typography>

                {orders.length === 0 ? (
                    <Paper sx={{ p: 4, textAlign: 'center' }}>
                        <Typography variant="body1" color="text.secondary">
                            You haven't placed any orders yet
                        </Typography>
                        <Button
                            variant="contained"
                            sx={{ mt: 2 }}
                            onClick={() => navigate('/customer/request')}
                        >
                            Place Your First Order
                        </Button>
                    </Paper>
                ) : (
                    <TableContainer component={Paper}>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Order ID</TableCell>
                                    <TableCell>Type</TableCell>
                                    <TableCell>Date</TableCell>
                                    <TableCell>Status</TableCell>
                                    <TableCell>Price</TableCell>
                                    <TableCell>Actions</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {orders.map((order) => (
                                    <TableRow key={order.id}>
                                        <TableCell>#{order.id}</TableCell>
                                        <TableCell>
                                            {order.requestType === 'FUEL_DELIVERY' ? 'Fuel Delivery' : 'Roadside Assistance'}
                                        </TableCell>
                                        <TableCell>{format(new Date(order.requestedAt), 'PPP')}</TableCell>
                                        <TableCell>
                                            <Chip label={order.status} color={getStatusColor(order.status)} size="small" />
                                        </TableCell>
                                        <TableCell>R{order.finalPrice?.toFixed(2) || order.estimatedPrice?.toFixed(2) || '0'}</TableCell>
                                        <TableCell>
                                            <Button size="small" onClick={() => handleViewDetails(order)}>
                                                View Details
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                )}
            </Container>

            {/* Order Details Dialog */}
            <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
                {selectedOrder && (
                    <>
                        <DialogTitle>Order #{selectedOrder.id}</DialogTitle>
                        <DialogContent>
                            <Typography variant="body2" gutterBottom>
                                <strong>Service Type:</strong> {selectedOrder.requestType === 'FUEL_DELIVERY' ? 'Fuel Delivery' : 'Roadside Assistance'}
                            </Typography>
                            <Typography variant="body2" gutterBottom>
                                <strong>Status:</strong> <Chip label={selectedOrder.status} color={getStatusColor(selectedOrder.status)} size="small" />
                            </Typography>
                            <Typography variant="body2" gutterBottom>
                                <strong>Location:</strong> {selectedOrder.address}
                            </Typography>
                            {selectedOrder.vehicleType && (
                                <Typography variant="body2" gutterBottom>
                                    <strong>Vehicle:</strong> {selectedOrder.vehicleType} - {selectedOrder.licensePlate}
                                </Typography>
                            )}
                            {selectedOrder.fuelType && (
                                <Typography variant="body2" gutterBottom>
                                    <strong>Fuel:</strong> {selectedOrder.fuelType} - {selectedOrder.fuelQuantity} Liters
                                </Typography>
                            )}
                            {selectedOrder.issueType && (
                                <Typography variant="body2" gutterBottom>
                                    <strong>Issue:</strong> {selectedOrder.issueType}
                                </Typography>
                            )}
                            <Typography variant="body2" gutterBottom>
                                <strong>Requested:</strong> {format(new Date(selectedOrder.requestedAt), 'PPP p')}
                            </Typography>
                            {selectedOrder.completedAt && (
                                <Typography variant="body2" gutterBottom>
                                    <strong>Completed:</strong> {format(new Date(selectedOrder.completedAt), 'PPP p')}
                                </Typography>
                            )}
                            <Typography variant="body2" gutterBottom>
                                <strong>Price:</strong> R{selectedOrder.finalPrice?.toFixed(2) || selectedOrder.estimatedPrice?.toFixed(2)}
                            </Typography>
                            {selectedOrder.notes && (
                                <Typography variant="body2" gutterBottom>
                                    <strong>Notes:</strong> {selectedOrder.notes}
                                </Typography>
                            )}

                            {selectedOrder.status === 'COMPLETED' && (
                                <Box sx={{ mt: 3 }}>
                                    <Typography variant="subtitle1" gutterBottom>
                                        Rate this service
                                    </Typography>
                                    <Rating
                                        size="large"
                                        onChange={(event, newValue) => {
                                            if (newValue) handleRateService(newValue);
                                        }}
                                    />
                                </Box>
                            )}
                        </DialogContent>
                        <DialogActions>
                            <Button onClick={() => setOpenDialog(false)}>Close</Button>
                        </DialogActions>
                    </>
                )}
            </Dialog>
        </Box>
    );
}

export default OrderHistory;