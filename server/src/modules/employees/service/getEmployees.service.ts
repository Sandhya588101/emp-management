
import { getUsersCollection } from "../../../config/db.js";

export async function getEmployees() {
  const users = await getUsersCollection()
    .find(
      { role: "employee" },
      {
        projection: {
          password: 0,
        },
      }
    )
    .sort({ createdAt: -1 })
    .toArray();

  return users.map((user) => ({
    _id: user._id!.toString(),
    // empid: user.empid ?? "",
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  }));
}
