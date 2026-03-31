import React, { useState, useEffect } from 'react';
import {
    Box,
    Container,
    Typography,
    AppBar,
    Toolbar,
    IconButton,
    Paper,
    Grid,
    Card,
    CardContent,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    CircularProgress,
    Tabs,
    Tab
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import WorkIcon from '@mui/icons-material/Work';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip as RechartsTooltip,
    ResponsiveContainer,
    BarChart,
    Bar
} from 'recharts';

function Earnings() {
    const [earnings, setEarnings] = useState([]);
    const [stats, setStats] = useState({
        totalEarnings: 0,
        totalJobs: 0,
        averagePerJob: 0,
        bestDay: null
    });
    const [loading, setLoading] = useState(true);
    const [tabValue, setTabValue] = useState(0);
    const navigate = useNavigate();

    useEffect(() => {
        fetchEarnings();
    }, []);

    const fetchEarnings = async () => {
        try {
            const response = await axios.get('http://localhost:8080/api/driver/jobs');
            const completedJobs = response.data.filter(job => job.status === 'COMPLETED');
            setEarnings(completedJobs);

            // Calculate stats
            const totalEarnings = completedJobs.reduce((sum, job) => sum + (job.finalPrice || job.estimatedPrice || 0), 0);
            const totalJobs = completedJobs.length;
            const averagePerJob = totalJobs > 0 ? totalEarnings / totalJobs : 0;

            setStats({
                totalEarnings,
                totalJobs,
                averagePerJob,
                bestDay: completedJobs.length > 0 ? completedJobs[0].completedAt : null
            });
        } catch (error) {
            console.error('Failed to fetch earnings:', error);
        } finally {
            setLoading(false);
        }
    };

    // Prepare chart data
    const getChartData = () => {
        const earningsByDay = {};
        earnings.forEach(job => {
            if (job.completedAt) {
                const date = format(new Date(job.completedAt), 'MMM dd');
                const amount = job.finalPrice || job.estimatedPrice || 0;
                earningsByDay[date] = (earningsByDay[date] || 0) + amount;
            }
        });

        return Object.entries(earningsByDay).map(([date, amount]) => ({
            date,
            amount
        }));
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
                        My Earnings
                    </Typography>
                </Toolbar>
            </AppBar>

            <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
                <Typography variant="h4" gutterBottom>
                    Earnings Overview
                </Typography>

                {/* Stats Cards */}
                <Grid container spacing={3} sx={{ mb: 4 }}>
                    <Grid item xs={12} md={4}>
                        <Card>
                            <CardContent>
                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                    <AttachMoneyIcon sx={{ fontSize: 40, color: '#FF6B00', mr: 2 }} />
                                    <Typography variant="h6">Total Earnings</Typography>
                                </Box>
                                <Typography variant="h3">R{stats.totalEarnings.toFixed(2)}</Typography>
                            </CardContent>
                        </Card>
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <Card>
                            <CardContent>
                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                    <WorkIcon sx={{ fontSize: 40, color: '#FF6B00', mr: 2 }} />
                                    <Typography variant="h6">Total Jobs</Typography>
                                </Box>
                                <Typography variant="h3">{stats.totalJobs}</Typography>
                            </CardContent>
                        </Card>
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <Card>
                            <CardContent>
                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                    <TrendingUpIcon sx={{ fontSize: 40, color: '#FF6B00', mr: 2 }} />
                                    <Typography variant="h6">Average per Job</Typography>
                                </Box>
                                <Typography variant="h3">R{stats.averagePerJob.toFixed(2)}</Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>

                {/* Charts */}
                <Paper sx={{ p: 3, mb: 3 }}>
                    <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} sx={{ mb: 3 }}>
                        <Tab label="Line Chart" />
                        <Tab label="Bar Chart" />
                    </Tabs>

                    <Box sx={{ height: 400 }}>
                        {tabValue === 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={getChartData()}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="date" />
                                    <YAxis />
                                    <RechartsTooltip formatter={(value) => `R${value.toFixed(2)}`} />
                                    <Line type="monotone" dataKey="amount" stroke="#FF6B00" strokeWidth={2} />
                                </LineChart>
                            </ResponsiveContainer>
                        ) : (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={getChartData()}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="date" />
                                    <YAxis />
                                    <RechartsTooltip formatter={(value) => `R${value.toFixed(2)}`} />
                                    <Bar dataKey="amount" fill="#FF6B00" />
                                </BarChart>
                            </ResponsiveContainer>
                        )}
                    </Box>
                </Paper>

                {/* Earnings History Table */}
                <TableContainer component={Paper}>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>Job ID</TableCell>
                                <TableCell>Date</TableCell>
                                <TableCell>Type</TableCell>
                                <TableCell align="right">Amount</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {earnings.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={4} align="center">
                                        <Typography color="text.secondary">No completed jobs yet</Typography>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                earnings.map((job) => (
                                    <TableRow key={job.id}>
                                        <TableCell>#{job.id}</TableCell>
                                        <TableCell>
                                            {job.completedAt ? format(new Date(job.completedAt), 'PPP') : format(new Date(job.requestedAt), 'PPP')}
                                        </TableCell>
                                        <TableCell>
                                            {job.requestType === 'FUEL_DELIVERY' ? 'Fuel Delivery' : 'Roadside Assistance'}
                                        </TableCell>
                                        <TableCell align="right">
                                            R{(job.finalPrice || job.estimatedPrice || 0).toFixed(2)}
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Container>
        </Box>
    );
}

export default Earnings;