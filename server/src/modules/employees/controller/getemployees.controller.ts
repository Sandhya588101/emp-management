import type { Request, Response, NextFunction } from "express";
import { getEmployees } from "../service/getEmployees.service.js";

export async function getAllEmployees(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const employees = await getEmployees();

    res.status(200).json({
      success: true,
      count: employees.length,
      data: employees,
    });
  } catch (error) {
    next(error);
  }
}