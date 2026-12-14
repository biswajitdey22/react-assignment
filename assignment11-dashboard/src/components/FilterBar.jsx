import React from 'react';
import {
  Paper,
  Box,
  TextField,
  MenuItem,
  Button,
  Typography,
  Stack
} from '@mui/material';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import { ORDER_CATEGORIES, ORDER_STATUSES } from '../constants';

const FilterBar = ({
  startDate,
  endDate,
  category,
  status,
  onStartDateChange,
  onEndDateChange,
  onCategoryChange,
  onStatusChange,
  onReset
}) => {
  const hasActiveFilters =
    Boolean(startDate) || Boolean(endDate) || category !== 'ALL' || status !== 'ALL';

  return (
    <Paper elevation={0} sx={{ p: 2.5 }}>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'stretch', md: 'center' }}
        spacing={2}
        mb={2}
      >
        <Box>
          <Typography variant="subtitle1" fontWeight={700}>
            Filter Order Analytics
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Narrow KPI widgets, trend charts, and recent orders by Date Range, Category, or
            Status
          </Typography>
        </Box>

        {hasActiveFilters && (
          <Button
            variant="outlined"
            size="small"
            startIcon={<RestartAltIcon />}
            onClick={onReset}
          >
            Reset Filters
          </Button>
        )}
      </Stack>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, 1fr)',
            md: 'repeat(4, 1fr)'
          },
          gap: 2
        }}
      >
        <TextField
          label="Start Date"
          type="date"
          size="small"
          value={startDate}
          onChange={(e) => onStartDateChange(e.target.value)}
          slotProps={{ inputLabel: { shrink: true } }}
          fullWidth
        />

        <TextField
          label="End Date"
          type="date"
          size="small"
          value={endDate}
          onChange={(e) => onEndDateChange(e.target.value)}
          slotProps={{ inputLabel: { shrink: true } }}
          fullWidth
        />

        <TextField
          select
          label="Category"
          size="small"
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
          fullWidth
        >
          <MenuItem value="ALL">All Categories</MenuItem>
          {ORDER_CATEGORIES.map((cat) => (
            <MenuItem key={cat} value={cat}>
              {cat}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          select
          label="Order Status"
          size="small"
          value={status}
          onChange={(e) => onStatusChange(e.target.value)}
          fullWidth
        >
          <MenuItem value="ALL">All Statuses</MenuItem>
          {ORDER_STATUSES.map((st) => (
            <MenuItem key={st} value={st}>
              {st}
            </MenuItem>
          ))}
        </TextField>
      </Box>
    </Paper>
  );
};

export default FilterBar;
