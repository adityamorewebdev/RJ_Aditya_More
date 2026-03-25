import { useState, useEffect } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import EditForm from './EditForm';

export default function EditDialog({ open, inquiry, onClose, onSave }) {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: '',
        message: ''
    });
    const [errors, setErrors] = useState({});
    const [confirmOpen, setConfirmOpen] = useState(false);

    useEffect(() => {
        if (inquiry) {
            setFormData({
                name: inquiry.name || '',
                email: inquiry.email || '',
                subject: inquiry.subject || '',
                message: inquiry.message || ''
            });
            setErrors({});
        }
    }, [inquiry]);

    const handleChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));

        if (field === 'email') {
            setErrors(prev => ({ ...prev, email: '' }));
        }
    };

    const validate = () => {
        const nextErrors = {};
        const email = formData.email.trim();

        if (!email) {
            nextErrors.email = 'Please enter an email address so we can identify this inquiry.';
        } else if (email.length > 254) {
            nextErrors.email = 'That email address is too long. Please shorten it.';
        } else {
            const basicFormat = /^[A-Za-z0-9]+([._%+-][A-Za-z0-9]+)*@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
            const hasDoubleDots = email.includes('..');
            const hasLeadingOrTrailingDot = email.startsWith('.') || email.endsWith('.');
            const hasInvalidDomainLabel = email
                .split('@')[1]
                ?.split('.')
                .some((label) => label.startsWith('-') || label.endsWith('-'));

            if (hasLeadingOrTrailingDot || hasDoubleDots || hasInvalidDomainLabel || !basicFormat.test(email)) {
                nextErrors.email =
                    'Please use a valid email like name@example.com. Allowed characters are letters, numbers, and . _ % + - only.';
            }
        }

        setErrors(nextErrors);
        return Object.keys(nextErrors).length === 0;
    };

    const handleSaveClick = () => {
        if (!validate()) {
            return;
        }
        setConfirmOpen(true);
    };

    const handleConfirmClose = () => {
        setConfirmOpen(false);
    };

    const handleConfirmSave = () => {
        setConfirmOpen(false);
        const cleaned = {
            ...formData,
            email: formData.email.trim()
        };
        onSave(cleaned);
    };

    return (
        <>
            <Dialog
                open={open}
                onClose={onClose}
                maxWidth="sm"
                fullWidth
            >
                <DialogTitle>Edit Inquiry</DialogTitle>
                <DialogContent>
                    <Box sx={{ mt: 2 }}>
                        <EditForm
                            formData={formData}
                            onChange={handleChange}
                            errors={errors}
                        />
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={onClose}>Cancel</Button>
                    <Button onClick={handleSaveClick} variant="contained">
                        Save
                    </Button>
                </DialogActions>
            </Dialog>

            <Dialog open={confirmOpen} onClose={handleConfirmClose}>
                <DialogTitle>Save changes?</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        This will update the inquiry details.
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleConfirmClose}>Cancel</Button>
                    <Button onClick={handleConfirmSave} variant="contained">
                        Save
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    );
}
