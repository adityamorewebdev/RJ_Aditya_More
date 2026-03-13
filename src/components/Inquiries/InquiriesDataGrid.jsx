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
            sx={{
                border: 0,
                color: 'text.primary',
                backgroundColor: 'transparent',
                '& .MuiDataGrid-columnHeaders': {
                    backgroundColor: 'rgba(18, 24, 34, 0.9)',
                    borderBottom: '1px solid rgba(255, 255, 255, 0.08)'
                },
                '& .MuiDataGrid-row': {
                    borderBottom: '1px solid rgba(255, 255, 255, 0.06)'
                },
                '& .MuiDataGrid-cell': {
                    borderBottomColor: 'rgba(255, 255, 255, 0.06)'
                },
                '& .MuiDataGrid-footerContainer': {
                    borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                    backgroundColor: 'rgba(14, 18, 26, 0.9)'
                },
                '& .MuiDataGrid-virtualScroller': {
                    backgroundColor: 'rgba(11, 13, 18, 0.65)'
                },
                '& .MuiDataGrid-row:hover': {
                    backgroundColor: 'rgba(45, 129, 240, 0.12)'
                },
                '& .MuiButtonBase-root': {
                    color: 'inherit'
                }
            }}
            disableRowSelectionOnClick
        />
    );
}
