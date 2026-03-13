import { DataGrid } from '@mui/x-data-grid';
import IconButton from '@mui/material/IconButton';
import MoreVertIcon from '@mui/icons-material/MoreVert';

export default function InquiriesDataGrid({
    rows,
    onMenuClick,
    loading,
    paginationModel,
    onPaginationModelChange,
    rowCount
}) {
    const columns = [
        { field: 'name', headerName: 'Name', width: 180, flex: 1 },
        { field: 'email', headerName: 'Email', width: 200, flex: 1 },
        { field: 'subject', headerName: 'Subject', width: 200, flex: 1 },
        { field: 'message', headerName: 'Message', width: 300, flex: 1 },
        {
            field: 'actions',
            headerName: 'Actions',
            width: 80,
            sortable: false,
            renderCell: (params) => (
                <IconButton
                    onClick={(e) => onMenuClick(e, params.row)}
                    size="small"
                >
                    <MoreVertIcon />
                </IconButton>
            )
        }
    ];

    return (
        <DataGrid
            rows={rows}
            columns={columns}
            loading={loading}
            pagination
            paginationMode="server"
            rowCount={rowCount}
            paginationModel={paginationModel}
            onPaginationModelChange={onPaginationModelChange}
            pageSizeOptions={[5, 10, 25, 50]}
            sx={{ border: 0 }}
            disableRowSelectionOnClick
        />
    );
}
