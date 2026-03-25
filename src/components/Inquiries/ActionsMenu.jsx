import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';

export default function ActionsMenu({ anchorEl, open, onClose, onEdit, onDelete }) {
    return (
        <Menu
            anchorEl={anchorEl}
            open={open}
            onClose={onClose}
        >
            <MenuItem onClick={onEdit}>Edit</MenuItem>
            <MenuItem onClick={onDelete}>Delete</MenuItem>
        </Menu>
    );
}