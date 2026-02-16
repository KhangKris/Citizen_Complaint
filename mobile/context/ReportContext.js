import React, { createContext, useState, useContext, useEffect } from 'react';
import { reportService } from '../services/api';

const ReportContext = createContext();

export const ReportProvider = ({ children }) => {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(false);
    const [stats, setStats] = useState({});

    const fetchReports = async (filters = {}) => {
        setLoading(true);
        try {
            const data = await reportService.getReports(filters);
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
        setLoading(true);
        try {
            const newReport = await reportService.createReport(reportData);
            setReports((prev) => [newReport, ...prev]);
            return newReport;
        } catch (error) {
            console.error('Error submitting report:', error);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const updateReportStatus = async (id, status, assigned_department) => {
        try {
            const updated = await reportService.updateReport(id, { status, assigned_department });
            setReports((prev) => prev.map((r) => (r.id === id ? updated : r)));
            return updated;
        } catch (error) {
            console.error('Error updating report:', error);
            throw error;
        }
    };

    return (
        <ReportContext.Provider
            value={{
                reports,
                loading,
                stats,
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
