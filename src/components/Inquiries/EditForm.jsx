import TextField from '@mui/material/TextField';
import Box from '@mui/material/Box';

export default function EditForm({ formData, onChange, errors = {} }) {
    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
                label="Name"
                value={formData.name}
                onChange={(e) => onChange('name', e.target.value)}
                fullWidth
            />
            <TextField
                label="Email"
                type="email"
                value={formData.email}
                onChange={(e) => onChange('email', e.target.value)}
                error={Boolean(errors.email)}
                helperText={errors.email}
                fullWidth
            />
            <TextField
                label="Subject"
                value={formData.subject}
                onChange={(e) => onChange('subject', e.target.value)}
                fullWidth
            />
            <TextField
                label="Message"
                value={formData.message}
                onChange={(e) => onChange('message', e.target.value)}
                multiline
                rows={4}
                fullWidth
            />
        </Box>
    );
}
