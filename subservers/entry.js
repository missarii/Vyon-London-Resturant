// Employee Attendance Entry Backend
const express = require('express');
const router = express.Router();
const db = require('better-sqlite3')('./database.sqlite');

// Initialize employees and attendance tables if not exist
const initDB = () => {
    db.prepare(`
        CREATE TABLE IF NOT EXISTS employees (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            employee_id TEXT UNIQUE NOT NULL,
            face_descriptor TEXT DEFAULT '',
            hourly_rate REAL DEFAULT 5.0,
            shift_hours REAL DEFAULT 8.0,
            active INTEGER DEFAULT 1,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `).run();
    
    // Add migration for existing databases - add columns if they don't exist
    try {
        db.prepare(`ALTER TABLE employees ADD COLUMN hourly_rate REAL DEFAULT 5.0`).run();
    } catch (e) {
        // Column already exists
    }
    try {
        db.prepare(`ALTER TABLE employees ADD COLUMN shift_hours REAL DEFAULT 8.0`).run();
    } catch (e) {
        // Column already exists
    }

    db.prepare(`
        CREATE TABLE IF NOT EXISTS attendance (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            employee_id INTEGER NOT NULL,
            action TEXT NOT NULL CHECK(action IN ('sign_in', 'sign_out')),
            time_recorded DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (employee_id) REFERENCES employees(id)
        )
    `).run();

    // Seed sample employees if table is empty
    const count = db.prepare('SELECT COUNT(*) as cnt FROM employees').get();
    if (count.cnt === 0) {
        const sampleEmployees = [
            { name: 'Ravi', employee_id: 'ID-1' },
            { name: 'Tharun', employee_id: 'ID-2' },
            { name: 'Kumar', employee_id: 'ID-3' },
            { name: 'Sarah', employee_id: 'ID-4' }
        ];

        const insert = db.prepare(`
            INSERT INTO employees (name, employee_id)
            VALUES (?, ?)
        `);

        const insertMany = db.transaction((items) => {
            for (const item of items) insert.run(item.name, item.employee_id);
        });
        insertMany(sampleEmployees);
    }
};

initDB();

// GET all employees (admin)
router.get('/employees', (req, res) => {
    try {
        const employees = db.prepare('SELECT * FROM employees ORDER BY created_at DESC').all();
        res.json({ success: true, employees });
    } catch (error) {
        console.error('Employees fetch error:', error);
        res.status(500).json({ success: false, message: 'Failed to load employees' });
    }
});

// POST add new employee
router.post('/employees', (req, res) => {
    const { name, employee_id } = req.body;

    if (!name || !employee_id) {
        return res.status(400).json({ success: false, message: 'Name and employee ID are required' });
    }

    try {
        const existing = db.prepare('SELECT * FROM employees WHERE employee_id = ?').get(employee_id);
        if (existing) {
            return res.status(400).json({ success: false, message: 'Employee ID already exists' });
        }

        const info = db.prepare(`
            INSERT INTO employees (name, employee_id)
            VALUES (?, ?)
        `).run(name, employee_id);

        const newEmployee = db.prepare('SELECT * FROM employees WHERE id = ?').get(info.lastInsertRowid);
        res.json({ success: true, message: 'Employee added successfully', employee: newEmployee });
    } catch (error) {
        console.error('Add employee error:', error);
        res.status(500).json({ success: false, message: 'Failed to add employee' });
    }
});

// PUT update employee hourly rate and shift hours
router.put('/employees/:id/rate', (req, res) => {
    const { hourly_rate, shift_hours } = req.body;
    
    try {
        const existing = db.prepare('SELECT * FROM employees WHERE id = ?').get(req.params.id);
        if (!existing) {
            return res.status(404).json({ success: false, message: 'Employee not found' });
        }

        db.prepare(`
            UPDATE employees 
            SET hourly_rate = ?, shift_hours = ?
            WHERE id = ?
        `).run(hourly_rate || 5, shift_hours || 8, req.params.id);

        res.json({ success: true, message: 'Employee rate updated successfully' });
    } catch (error) {
        console.error('Update rate error:', error);
        res.status(500).json({ success: false, message: 'Failed to update employee rate' });
    }
});

// GET monthly salary report based on attendance
router.get('/salary', (req, res) => {
    try {
        const { month } = req.query;
        
        if (!month) {
            return res.status(400).json({ success: false, message: 'Month parameter is required (YYYY-MM format)' });
        }

        // Get all employees with their rates
        const employees = db.prepare(`
            SELECT id, name, employee_id, hourly_rate, shift_hours 
            FROM employees 
            WHERE active = 1
        `).all();

        // Get attendance data for the month (sign in/out pairs)
        const attendanceData = db.prepare(`
            SELECT 
                a.employee_id,
                a.action,
                a.time_recorded
            FROM attendance a
            WHERE strftime('%Y-%m', a.time_recorded) = ?
            ORDER BY a.employee_id, a.time_recorded ASC
        `).all(month);

        // Process attendance to calculate hours per day per employee
        const employeeAttendance = {};
        
        attendanceData.forEach(record => {
            if (!employeeAttendance[record.employee_id]) {
                employeeAttendance[record.employee_id] = {};
            }
            
            const dateKey = record.time_recorded.split('T')[0];
            if (!employeeAttendance[record.employee_id][dateKey]) {
                employeeAttendance[record.employee_id][dateKey] = { sign_in: null, sign_out: null };
            }
            
            employeeAttendance[record.employee_id][dateKey][record.action] = record.time_recorded;
        });

        // Calculate salary for each employee
        const salaryReport = employees.map(emp => {
            const empAttendance = employeeAttendance[emp.id] || {};
            let totalHours = 0;
            let daysPresent = 0;

            Object.keys(empAttendance).forEach(date => {
                const dayData = empAttendance[date];
                if (dayData.sign_in && dayData.sign_out) {
                    // Both sign in and sign out recorded - calculate hours
                    const signInTime = new Date(dayData.sign_in);
                    const signOutTime = new Date(dayData.sign_out);
                    const hoursDiff = (signOutTime - signInTime) / (1000 * 60 * 60); // Convert to hours
                    
                    // If sign out is before sign in (next day), add 24 hours
                    const effectiveHours = hoursDiff > 0 ? hoursDiff : 8;
                    totalHours += effectiveHours;
                    daysPresent++;
                } else if (dayData.sign_in) {
                    // Only sign in - assume full shift
                    totalHours += emp.shift_hours || 8;
                    daysPresent++;
                }
            });

            const hourlyRate = emp.hourly_rate || 5;
            const grossSalary = totalHours * hourlyRate;
            // Deductions: 10% for taxes/benefits (can be customized)
            const deductions = grossSalary * 0.1;
            const netSalary = grossSalary - deductions;

            return {
                id: emp.id,
                name: emp.name,
                employee_id: emp.employee_id,
                days_present: daysPresent,
                total_hours: parseFloat(totalHours.toFixed(1)),
                hourly_rate: hourlyRate,
                gross_salary: parseFloat(grossSalary.toFixed(2)),
                deductions: parseFloat(deductions.toFixed(2)),
                net_salary: parseFloat(netSalary.toFixed(2))
            };
        });

        res.json({ success: true, salaryReport });
    } catch (error) {
        console.error('Salary calculation error:', error);
        res.status(500).json({ success: false, message: 'Failed to calculate salary' });
    }
});

// DELETE employee
router.delete('/employees/:id', (req, res) => {
    try {
        const existing = db.prepare('SELECT * FROM employees WHERE id = ?').get(req.params.id);
        if (!existing) {
            return res.status(404).json({ success: false, message: 'Employee not found' });
        }

        db.prepare('DELETE FROM employees WHERE id = ?').run(req.params.id);
        res.json({ success: true, message: 'Employee deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to delete employee' });
    }
});

// GET attendance records
router.get('/attendance', (req, res) => {
    try {
        const { date, employee_id, limit = 50 } = req.query;
        
        let sql = `
            SELECT a.id, a.employee_id, a.action, a.time_recorded as timestamp, e.name, e.employee_id
            FROM attendance a 
            JOIN employees e ON a.employee_id = e.id
        `;
        const params = [];

        if (date) {
            sql += ' WHERE DATE(a.time_recorded) = ?';
            params.push(date);
        } else if (employee_id) {
            sql += ' WHERE a.employee_id = ?';
            params.push(parseInt(employee_id));
        }

        sql += ' ORDER BY a.time_recorded DESC LIMIT ?';
        params.push(parseInt(limit));

        const records = db.prepare(sql).all(...params);
        res.json({ success: true, records });
    } catch (error) {
        console.error('Attendance fetch error:', error);
        res.status(500).json({ success: false, message: 'Failed to load attendance records' });
    }
});

// POST record attendance (sign in/out)
router.post('/attendance', (req, res) => {
    const { employee_id, action } = req.body;

    if (!employee_id || !action) {
        return res.status(400).json({ success: false, message: 'Employee ID and action are required' });
    }

    try {
        // Check if employee exists
        const employee = db.prepare('SELECT * FROM employees WHERE employee_id = ? OR id = ?').get(employee_id, employee_id);
        if (!employee) {
            return res.status(404).json({ success: false, message: 'Employee not found' });
        }

        // Check last action to prevent duplicate sign in/out
        const lastAction = db.prepare(`
            SELECT * FROM attendance 
            WHERE employee_id = ? 
            ORDER BY time_recorded DESC 
            LIMIT 1
        `).get(employee.id);

        if (lastAction && lastAction.action === action) {
            return res.json({ 
                success: true, 
                message: `Already ${action === 'sign_in' ? 'signed in' : 'signed out'}`, 
                record: lastAction 
            });
        }

        const info = db.prepare(`
            INSERT INTO attendance (employee_id, action)
            VALUES (?, ?)
        `).run(employee.id, action);

        const record = db.prepare(`
            SELECT a.*, e.name, e.employee_id 
            FROM attendance a 
            JOIN employees e ON a.employee_id = e.id
            WHERE a.id = ?
        `).get(info.lastInsertRowid);

        res.json({ success: true, message: `${action === 'sign_in' ? 'Sign In' : 'Sign Out'} recorded`, record });
    } catch (error) {
        console.error('Record attendance error:', error);
        res.status(500).json({ success: false, message: 'Failed to record attendance' });
    }
});

// GET today's attendance summary
router.get('/attendance/today', (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];
        
        const summary = db.prepare(`
            SELECT 
                e.id, e.name, e.employee_id,
                MAX(CASE WHEN a.action = 'sign_in' THEN a.time_recorded END) as sign_in_time,
                MAX(CASE WHEN a.action = 'sign_out' THEN a.time_recorded END) as sign_out_time,
                CASE 
                    WHEN MAX(CASE WHEN a.action = 'sign_in' THEN 1 ELSE 0 END) = 1 
                    THEN 'Signed In' 
                    ELSE 'Signed Out' 
                END as status
            FROM employees e
            LEFT JOIN attendance a ON e.id = a.employee_id AND DATE(a.time_recorded) = ?
            GROUP BY e.id
            ORDER BY e.name
        `).all(today);

        res.json({ success: true, summary });
    } catch (error) {
        console.error('Today attendance error:', error);
        res.status(500).json({ success: false, message: 'Failed to load today\'s attendance' });
    }
});

module.exports = router;// update 1767326442
// update 1768886149
// update 1769157036
// update 1770620421
// update 1771307112
// update 1771488011
