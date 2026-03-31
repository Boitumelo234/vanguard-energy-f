import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
    Box,
    Container,
    Paper,
    Typography,
    TextField,
    Button,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Grid,
    Alert,
    CircularProgress,
    Stepper,
    Step,
    StepLabel
} from '@mui/material';
import axios from 'axios';
import toast from 'react-hot-toast';

function RequestService() {
    const navigate = useNavigate();
    const location = useLocation();
    const initialType = location.state?.type || 'FUEL_DELIVERY';

    const [activeStep, setActiveStep] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [requestData, setRequestData] = useState({
        requestType: initialType,
        pickupLatitude: '-26.2041',
        pickupLongitude: '28.0473',
        address: '',
        vehicleType: '',
        licensePlate: '',
        fuelType: 'PETROL',
        fuelQuantity: 5,
        issueType: '',
        notes: ''
    });

    const steps = initialType === 'FUEL_DELIVERY'
        ? ['Location', 'Vehicle Details', 'Fuel Details', 'Confirm']
        : ['Location', 'Vehicle Details', 'Issue Details', 'Confirm'];

    const handleNext = () => {
        if (activeStep === steps.length - 1) {
            handleSubmit();
        } else {
            setActiveStep((prev) => prev + 1);
        }
    };

    const handleBack = () => {
        setActiveStep((prev) => prev - 1);
    };

    const handleChange = (field, value) => {
        setRequestData(prev => ({ ...prev, [field]: value }));
    };

    const handleSubmit = async () => {
        setLoading(true);
        setError('');

        try {
            const response = await axios.post('http://localhost:8080/api/requests/create', requestData);
            toast.success('Request submitted successfully!');
            navigate('/customer/dashboard');
        } catch (err) {
            setError('Failed to submit request. Please try again.');
            toast.error('Failed to submit request');
        } finally {
            setLoading(false);
        }
    };

    const renderStepContent = () => {
        switch(activeStep) {
            case 0:
                return (
                    <Box>
                        <Typography variant="h6" gutterBottom>
                            Your Location
                        </Typography>
                        <TextField
                            fullWidth
                            label="Enter your current location"
                            variant="outlined"
                            value={requestData.address}
                            onChange={(e) => handleChange('address', e.target.value)}
                            required
                            placeholder="e.g., 123 Main Street, Johannesburg"
                        />
                        <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                            We'll send assistance to this location
                        </Typography>
                    </Box>
                );

            case 1:
                return (
                    <Box>
                        <Typography variant="h6" gutterBottom>
                            Vehicle Details
                        </Typography>
                        <Grid container spacing={2}>
                            <Grid item xs={12}>
                                <FormControl fullWidth required>
                                    <InputLabel>Vehicle Type</InputLabel>
                                    <Select
                                        value={requestData.vehicleType}
                                        onChange={(e) => handleChange('vehicleType', e.target.value)}
                                        label="Vehicle Type"
                                    >
                                        <MenuItem value="CAR">Car</MenuItem>
                                        <MenuItem value="SUV">SUV</MenuItem>
                                        <MenuItem value="TRUCK">Truck</MenuItem>
                                        <MenuItem value="MOTORCYCLE">Motorcycle</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="License Plate"
                                    variant="outlined"
                                    value={requestData.licensePlate}
                                    onChange={(e) => handleChange('licensePlate', e.target.value)}
                                    required
                                />
                            </Grid>
                        </Grid>
                    </Box>
                );

            case 2:
                if (initialType === 'FUEL_DELIVERY') {
                    return (
                        <Box>
                            <Typography variant="h6" gutterBottom>
                                Fuel Details
                            </Typography>
                            <Grid container spacing={2}>
                                <Grid item xs={12}>
                                    <FormControl fullWidth required>
                                        <InputLabel>Fuel Type</InputLabel>
                                        <Select
                                            value={requestData.fuelType}
                                            onChange={(e) => handleChange('fuelType', e.target.value)}
                                            label="Fuel Type"
                                        >
                                            <MenuItem value="PETROL">Petrol</MenuItem>
                                            <MenuItem value="DIESEL">Diesel</MenuItem>
                                        </Select>
                                    </FormControl>
                                </Grid>
                                <Grid item xs={12}>
                                    <TextField
                                        fullWidth
                                        label="Fuel Quantity (Liters)"
                                        type="number"
                                        variant="outlined"
                                        value={requestData.fuelQuantity}
                                        onChange={(e) => handleChange('fuelQuantity', parseFloat(e.target.value))}
                                        required
                                        inputProps={{ min: 1, max: 50 }}
                                    />
                                </Grid>
                            </Grid>
                        </Box>
                    );
                } else {
                    return (
                        <Box>
                            <Typography variant="h6" gutterBottom>
                                Issue Details
                            </Typography>
                            <Grid container spacing={2}>
                                <Grid item xs={12}>
                                    <FormControl fullWidth required>
                                        <InputLabel>Issue Type</InputLabel>
                                        <Select
                                            value={requestData.issueType}
                                            onChange={(e) => handleChange('issueType', e.target.value)}
                                            label="Issue Type"
                                        >
                                            <MenuItem value="FLAT_TIRE">Flat Tire</MenuItem>
                                            <MenuItem value="BATTERY">Battery Issue</MenuItem>
                                            <MenuItem value="TOWING">Towing Required</MenuItem>
                                            <MenuItem value="ENGINE">Engine Problem</MenuItem>
                                            <MenuItem value="OTHER">Other</MenuItem>
                                        </Select>
                                    </FormControl>
                                </Grid>
                                <Grid item xs={12}>
                                    <TextField
                                        fullWidth
                                        label="Additional Notes"
                                        multiline
                                        rows={3}
                                        variant="outlined"
                                        value={requestData.notes}
                                        onChange={(e) => handleChange('notes', e.target.value)}
                                        placeholder="Describe the issue in detail..."
                                    />
                                </Grid>
                            </Grid>
                        </Box>
                    );
                }

            case 3:
                return (
                    <Box>
                        <Typography variant="h6" gutterBottom>
                            Confirm Your Request
                        </Typography>
                        <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
                            <Typography variant="body2"><strong>Location:</strong> {requestData.address || 'Not specified'}</Typography>
                            <Typography variant="body2"><strong>Vehicle:</strong> {requestData.vehicleType || 'Not specified'} - {requestData.licensePlate || 'Not specified'}</Typography>
                            {initialType === 'FUEL_DELIVERY' ? (
                                <>
                                    <Typography variant="body2"><strong>Fuel Type:</strong> {requestData.fuelType}</Typography>
                                    <Typography variant="body2"><strong>Quantity:</strong> {requestData.fuelQuantity} Liters</Typography>
                                </>
                            ) : (
                                <Typography variant="body2"><strong>Issue:</strong> {requestData.issueType || 'Not specified'}</Typography>
                            )}
                            {requestData.notes && (
                                <Typography variant="body2"><strong>Notes:</strong> {requestData.notes}</Typography>
                            )}
                        </Paper>
                        <Alert severity="info">
                            Estimated Price: R{initialType === 'FUEL_DELIVERY' ? (50 + requestData.fuelQuantity * 15).toFixed(2) : '150.00'}
                        </Alert>
                    </Box>
                );

            default:
                return null;
        }
    };

    return (
        <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
            <Paper sx={{ p: 3 }}>
                <Typography variant="h4" gutterBottom>
                    {initialType === 'FUEL_DELIVERY' ? 'Request Fuel Delivery' : 'Request Roadside Assistance'}
                </Typography>

                <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
                    {steps.map((label) => (
                        <Step key={label}>
                            <StepLabel>{label}</StepLabel>
                        </Step>
                    ))}
                </Stepper>

                {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {error}
                    </Alert>
                )}

                {renderStepContent()}

                <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
                    <Button
                        variant="outlined"
                        onClick={handleBack}
                        disabled={activeStep === 0}
                    >
                        Back
                    </Button>
                    <Button
                        variant="contained"
                        onClick={handleNext}
                        disabled={loading}
                    >
                        {loading ? <CircularProgress size={24} /> : (activeStep === steps.length - 1 ? 'Submit' : 'Next')}
                    </Button>
                </Box>
            </Paper>
        </Container>
    );
}

export default RequestService;