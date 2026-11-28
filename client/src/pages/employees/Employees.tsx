
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Plus, Search, Pencil, Trash2,
    Users, ChevronLeft, ChevronRight, LoaderCircle,
} from "lucide-react";
import { getEmployees, deleteEmployee } from "../../ds/Employee";

interface Employee {
    _id?: string;
    id?: string;
    employeeId?: string;
    name: string;
    email: string;
    department: string;
    status?: "Active" | "Inactive" | "On Leave";
}

export default function Employees() {
    const navigate = useNavigate();

    const [employees, setEmployees] = useState<Employee[]>([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 8;

    // Fetch employees
    const loadEmployees = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getEmployees();
            const result = response.data;

            const list = Array.isArray(result)
                ? result
                : Array.isArray(result?.data)
                    ? result.data
                    : [];

            setEmployees(list);
        } catch (err) {
            console.error("Failed to fetch employees:", err);
            setError("Unable to load employees. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void loadEmployees();
    }, []);

    // Search employees
    const filteredEmployees = useMemo(() => {
        const value = search.trim().toLowerCase();

        if (!value) return employees;

        return employees.filter((employee) => {
            return (
                employee.name?.toLowerCase().includes(value) ||
                employee.email?.toLowerCase().includes(value) ||
                employee.employeeId?.toLowerCase().includes(value) ||
                employee.department?.toLowerCase().includes(value)
            );
        });
    }, [employees, search]);

    // Pagination
    const totalPages = Math.ceil(filteredEmployees.length / pageSize);

    const paginatedEmployees = filteredEmployees.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
    );

    // Delete employee
    const handleDelete = async (employee: Employee) => {
        const id = employee._id || employee.id || employee.employeeId;

        if (!id) {
            setError("Employee ID is missing. Cannot delete this employee.");
            return;
        }

        const confirmed = window.confirm(
            `Are you sure you want to delete ${employee.name}?`
        );

        if (!confirmed) return;

        try {
            setDeletingId(id);
            setError("");

            await deleteEmployee(id);

            setEmployees((prev) =>
                prev.filter(
                    (item) =>
                        (item._id || item.id || item.employeeId) !== id
                )
            );

            // Go to previous page if current page becomes empty
            if (
                paginatedEmployees.length === 1 &&
                currentPage > 1
            ) {
                setCurrentPage((prev) => prev - 1);
            }
        } catch (err) {
            console.error("Failed to delete employee:", err);
            setError("Unable to delete employee. Please try again.");
        } finally {
            setDeletingId(null);
        }
    };

    // Edit employee
    const handleEdit = (employee: Employee) => {
        const id = employee._id || employee.id || employee.employeeId;

        if (!id) return;

        navigate(`/employees/edit/${id}`);
    };

    return (
        <div className="flex h-full min-h-0 w-full flex-col text-slate-800">

            {/* Employee Table Card */}
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-slate-100 bg-white shadow-sm shadow-slate-200/30">

                {/* Table Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 p-4">
                    <div>
                        <h2 className="text-sm font-bold text-slate-800">
                            Employees
                        </h2>
                    </div>
                    <div className="flex items-center gap-2">
                        {/* Search */}
                        <div className="relative w-full sm:w-64">
                            <Search
                                size={16}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <input
                                type="text"
                                placeholder="Search Employees"
                                value={search}
                                onChange={(e) => {
                                    setSearch(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="w-full rounded-md border border-slate-300 py-2.5 pl-9 pr-3 text-xs outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-50"
                            />
                        </div>
                        <div>
                            <button
                                onClick={() => navigate("/employees/add")}
                                className="flex items-center gap-2 rounded-md bg-[#087cff] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700"
                            >
                                <Plus size={16} />
                                Add Employee
                            </button>
                        </div>
                    </div>
                </div>

                {/* Error */}
                {error && (
                    <div className="m-4 rounded-md bg-red-50 px-4 py-3 text-xs text-red-600">
                        {error}
                        <button
                            onClick={() => setError("")}
                            className="ml-3 font-semibold underline"
                        >
                            Dismiss
                        </button>
                    </div>
                )}

                {/* Table */}
                <div className="min-h-0 flex-1 overflow-auto px-3">
                    <table className="w-full min-w-[700px] text-left [&_td]:px-5 [&_td]:py-2">

                        <thead className="bg-[#e9edf3]">
                            <tr>
                                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                                    Employee Name
                                </th>

                                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                                    Employee ID
                                </th>

                                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                                    Email
                                </th>

                                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                                    Department
                                </th>

                                <th className="px-5 py-3 text-center text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                                    Actions
                                </th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">

                            {loading ? (
                                <tr>
                                    <td colSpan={5} className="py-12 text-center">
                                        <LoaderCircle
                                            size={22}
                                            className="mx-auto animate-spin text-blue-500"
                                        />
                                        <p className="mt-2 text-xs text-slate-400">
                                            Loading employees...
                                        </p>
                                    </td>
                                </tr>
                            ) : paginatedEmployees.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="!py-16 text-center"
                                    >
                                        <Users
                                            size={28}
                                            className="mx-auto text-slate-300"
                                        />
                                        <p className="mt-2 text-sm font-medium text-slate-600">
                                            No employees found
                                        </p>
                                        <p className="mt-1 text-xs text-slate-400">
                                            Try another search or add a new employee.
                                        </p>
                                    </td>
                                </tr>
                            ) : (
                                paginatedEmployees.map((employee) => {
                                    const id =
                                        employee._id ||
                                        employee.id ||
                                        employee.employeeId ||
                                        "";

                                    return (
                                        <tr
                                            key={id}
                                            className="transition hover:bg-slate-50/70 px-5 py-4"
                                        >
                                            {/* Name */}
                                            <td >
                                                <div className="flex items-center gap-3">
                                                    {/* <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-blue-50 text-xs font-bold text-blue-600">
                                                        {employee.name
                                                            ?.split(" ")
                                                            .map((part) => part[0])
                                                            .slice(0, 2)
                                                            .join("")
                                                            .toUpperCase()}
                                                    </div> */}

                                                    <span className="text-xs font-semibold text-slate-700">
                                                        {employee.name}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* Employee ID */}
                                            <td>
                                                <span className="text-xs text-slate-600">
                                                    {employee.employeeId || employee.id || employee._id}
                                                </span>
                                            </td>

                                            {/* Email */}
                                            <td>
                                                <span className="text-xs text-slate-600">
                                                    {employee.email}
                                                </span>
                                            </td>

                                            {/* Department */}
                                            <td>
                                                <span className="inline-flex rounded-md bg-blue-50 px-2.5 py-1 text-[11px] font-medium text-blue-600">
                                                    {employee.department}
                                                </span>
                                            </td>

                                            {/* Actions */}
                                            <td>
                                                <div className="flex items-center justify-center gap-2">

                                                    <button
                                                        onClick={() => handleEdit(employee)}
                                                        title="Edit Employee"
                                                        className="rounded-md p-2 text-blue-500 transition hover:bg-blue-50 hover:text-blue-700"
                                                    >
                                                        <Pencil size={16} />
                                                    </button>

                                                    <button
                                                        onClick={() => handleDelete(employee)}
                                                        disabled={deletingId === id}
                                                        title="Delete Employee"
                                                        className="rounded-md p-2 text-red-500 transition hover:bg-red-50 hover:text-red-700 disabled:opacity-40"
                                                    >
                                                        {deletingId === id ? (
                                                            <LoaderCircle
                                                                size={16}
                                                                className="animate-spin"
                                                            />
                                                        ) : (
                                                            <Trash2 size={16} />
                                                        )}
                                                    </button>

                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}

                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {!loading && filteredEmployees.length > 0 && (
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4">

                        <p className="text-[11px] text-slate-400">
                            Showing{" "}
                            {(currentPage - 1) * pageSize + 1}
                            {" - "}
                            {Math.min(
                                currentPage * pageSize,
                                filteredEmployees.length
                            )}
                            {" of "}
                            {filteredEmployees.length} employees
                        </p>

                        <div className="flex items-center gap-2">
                            <button
                                disabled={currentPage === 1}
                                onClick={() =>
                                    setCurrentPage((prev) => prev - 1)
                                }
                                className="rounded-md border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ChevronLeft size={15} />
                            </button>

                            <span className="px-2 text-xs font-semibold text-slate-600">
                                {currentPage} / {totalPages}
                            </span>

                            <button
                                disabled={currentPage >= totalPages}
                                onClick={() =>
                                    setCurrentPage((prev) => prev + 1)
                                }
                                className="rounded-md border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ChevronRight size={15} />
                            </button>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
}
