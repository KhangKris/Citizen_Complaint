import React, { createContext, useState, useContext } from 'react';
import { reportService } from '../services/reportService';
import { useAuth } from './AuthContext';

const ReportContext = createContext();

export const ReportProvider = ({ children }) => {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(false);
    const [stats, setStats] = useState({});
    const { user } = useAuth();

    const fetchReports = async (filters = {}) => {
        if (!user) return;
        setLoading(true);
        try {
            let data;
            if (user.role === 'admin') {
                data = await reportService.getAllReports(filters.category || null);
            } else {
                data = await reportService.getMyReports(user.uid);
            }
            setReports(data);
        } catch (error) {
            console.error('Error fetching reports:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchStats = async () => {
        try {
            const data = await reportService.getStats();
            setStats(data);
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    };

    const submitReport = async (reportData) => {
        if (!user) throw new Error('Not authenticated');
        setLoading(true);
        try {
            const result = await reportService.createReport(user.uid, reportData);
            // Optimistically add new report at front of list
            setReports((prev) => [{ ...reportData, ...result }, ...prev]);
            return result;
        } catch (error) {
            console.error('Error submitting report:', error);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const updateReportStatus = async (id, status, assignedDepartment) => {
        try {
            const updated = await reportService.updateReport(id, { status, assignedDepartment });
            setReports((prev) => prev.map((r) => (r.id === id ? updated : r)));
            return updated;
        } catch (error) {
            console.error('Error updating report:', error);
            throw error;
        }
    };

    // Derived: count of my active reports and high-priority reports
    const statistics = {
        active: reports.filter((r) => r.status !== 'resolved').length,
        highPriority: reports.filter((r) => r.priority === 'High').length,
    };

    return (
        <ReportContext.Provider
            value={{
                reports,
                loading,
                stats,
                statistics,
                fetchReports,
                fetchStats,
                submitReport,
                updateReportStatus,
            }}
        >
            {children}
        </ReportContext.Provider>
    );
};

export const useReports = () => useContext(ReportContext);
