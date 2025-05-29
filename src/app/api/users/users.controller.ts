import { NextResponse } from "next/server";
import { UsersService } from "./users.service";

export const getUsers = async () => {
  const userService = new UsersService();
  const users = await userService.getAllUsers();
  return NextResponse.json(users);
};
