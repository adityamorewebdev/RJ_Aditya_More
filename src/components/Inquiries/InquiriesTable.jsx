import { useState, useEffect, useMemo } from 'react';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import InquiriesDataGrid from './InquiriesDataGrid';
import ActionsMenu from './ActionsMenu';
import EditDialog from './EditDialog';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
export default function InquiriesTable() {
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [anchorEl, setAnchorEl] = useState(null);
    const [selectedRow, setSelectedRow] = useState(null);
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0
    });

    useEffect(() => {
        loadInquiries();
    }, [pagination.page, pagination.limit]);

    const loadInquiries = async () => {
        try {
            setLoading(true);
            const url = `${API_URL}/api/contacts?page=${pagination.page}&limit=${pagination.limit}`;

            console.log('Fetching from:', url);

            const response = await fetch(url);

            console.log('Response status:', response.status);
            console.log('Response content-type:', response.headers.get('content-type'));

            const text = await response.text();
            console.log('Raw response (first 500 chars):', text.substring(0, 500));

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}. Response: ${text.substring(0, 200)}`);
            }

            const contentType = response.headers.get('content-type');
            if (!contentType || !contentType.includes('application/json')) {
                throw new Error(`Expected JSON but got ${contentType}. Response: ${text.substring(0, 200)}`);
            }

            let result;
            try {
                result = JSON.parse(text);
            } catch (parseError) {
                throw new Error(`Failed to parse JSON. Raw response: ${text.substring(0, 200)}`);
            }

            console.log('Parsed result:', result);

            if (!result.success) {
                throw new Error('API returned success: false');
            }

            const transformedData = result.data.map(item => ({
                id: item._id,
                name: item.name,
                email: item.email,
                subject: item.subject,
                message: item.message
            }));

            setRows(transformedData);
            setPagination(prev => ({
                ...prev,
                total: result.total,
                totalPages: result.totalPages
            }));
            setError(null);
        } catch (err) {
            console.error('Full error object:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };
    const handleMenuOpen = (event, row) => {
        setAnchorEl(event.currentTarget);
        setSelectedRow(row);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
    };

    const handleEditClick = () => {
        setEditDialogOpen(true);
        handleMenuClose();
    };

    const handleEditClose = () => {
        setEditDialogOpen(false);
        setSelectedRow(null);
    };

    const handleSaveEdit = async (formData) => {
        try {
            const payload = {
                ...formData,
                email: formData.email?.trim()
            };
            const response = await fetch(`${API_URL}/api/contacts/${selectedRow.id}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload)
            });

            const rawText = await response.text();
            let result;
            try {
                result = rawText ? JSON.parse(rawText) : null;
            } catch {
                result = null;
            }

            if (!response.ok) {
                const serverMessage =
                    result?.message ||
                    result?.error ||
                    (typeof result === 'string' ? result : null) ||
                    rawText;
                throw new Error(
                    serverMessage
                        ? `Update failed (${response.status}): ${serverMessage}`
                        : `Update failed (${response.status}).`
                );
            }

            if (!result.success) {
                throw new Error(result.message || 'Failed to update contact');
            }

            setRows(prev => prev.map(row =>
                row.id === selectedRow.id
                    ? {
                        id: result.data._id,
                        name: result.data.name,
                        email: result.data.email,
                        subject: result.data.subject,
                        message: result.data.message
                    }
                    : row
            ));
            handleEditClose();
        } catch (err) {
            console.error('Update error:', err);
            setError(err.message);
        }
    };

    const handleDeleteClick = () => {
        setConfirmDeleteOpen(true);
        handleMenuClose();
    };

    const handleConfirmDeleteClose = () => {
        setConfirmDeleteOpen(false);
    };

    const handleConfirmDelete = async () => {
        if (!selectedRow) {
            setConfirmDeleteOpen(false);
            return;
        }

        try {
            const response = await fetch(`${API_URL}/api/contacts/${selectedRow.id}`, {
                method: 'DELETE'
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result = await response.json();

            if (!result.success) {
                throw new Error('Failed to delete contact');
            }

            setRows(prev => prev.filter(row => row.id !== selectedRow.id));
            setConfirmDeleteOpen(false);

            if (rows.length === 1 && pagination.page > 1) {
                setPagination(prev => ({ ...prev, page: prev.page - 1 }));
            } else {
                loadInquiries();
            }
        } catch (err) {
            console.error('Delete error:', err);
            setError(err.message);
        }
    };

    const handlePaginationModelChange = (model) => {
        setPagination(prev => {
            const nextPage = model.page + 1;
            const nextLimit = model.pageSize;

            if (prev.page === nextPage && prev.limit === nextLimit) {
                return prev;
            }

            return { ...prev, page: nextPage, limit: nextLimit };
        });
    };

    const darkTheme = useMemo(
        () =>
            createTheme({
                palette: {
                    mode: 'dark',
                    background: {
                        default: '#0b0d12',
                        paper: '#111621'
                    },
                    primary: {
                        main: '#2a7ff0'
                    },
                    secondary: {
                        main: '#2bd6d6'
                    }
                },
                shape: {
                    borderRadius: 12
                }
            }),
        []
    );

    if (loading && rows.length === 0) {
        return (
            <ThemeProvider theme={darkTheme}>
                <CssBaseline />
                <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
                    <CircularProgress />
                </Box>
            </ThemeProvider>
        );
    }

    return (
        <ThemeProvider theme={darkTheme}>
            <CssBaseline />
            <Box
                display="flex"
                flexDirection="column"
                justifyContent="center"
                alignItems="center"
                minHeight="100vh"
                width="100%"
                p={2}
            >
                {error && (
                    <Alert severity="error" sx={{ mb: 2, width: '100%', maxWidth: 1200 }}>
                        {error}
                    </Alert>
                )}

                <Paper
                    sx={{
                        height: 600,
                        width: '100%',
                        maxWidth: 1200,
                        border: '1px solid rgba(255,255,255,0.08)',
                        backgroundImage: 'linear-gradient(180deg, rgba(17,22,33,0.95) 0%, rgba(13,18,27,0.98) 100%)',
                        boxShadow: '0 18px 40px rgba(0,0,0,0.45)'
                    }}
                >
                    <InquiriesDataGrid
                        rows={rows}
                        onMenuClick={handleMenuOpen}
                        loading={loading}
                        paginationModel={{
                            page: pagination.page - 1,
                            pageSize: pagination.limit
                        }}
                        onPaginationModelChange={handlePaginationModelChange}
                        rowCount={pagination.total}
                    />
                </Paper>

                <ActionsMenu
                    anchorEl={anchorEl}
                    open={Boolean(anchorEl)}
                    onClose={handleMenuClose}
                    onEdit={handleEditClick}
                    onDelete={handleDeleteClick}
                />

            <EditDialog
                open={editDialogOpen}
                inquiry={selectedRow}
                onClose={handleEditClose}
                onSave={handleSaveEdit}
            />

            <Dialog
                open={confirmDeleteOpen}
                onClose={handleConfirmDeleteClose}
                maxWidth="xs"
                fullWidth
            >
                <DialogTitle>Delete inquiry?</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        This will permanently delete the selected inquiry. This action cannot be undone.
                    </DialogContentText>
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button onClick={handleConfirmDeleteClose} color="inherit">
                        Cancel
                    </Button>
                    <Button
                        onClick={handleConfirmDelete}
                        color="error"
                        variant="contained"
                    >
                        Delete
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
        </ThemeProvider>
    );
}
