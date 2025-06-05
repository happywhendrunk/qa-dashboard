import { NextRequest, NextResponse } from "next/server";
import { UsersService } from "./users.service";

export const getUsers = async () => {
  const userService = new UsersService();
  const users = await userService.getAllUsers();
  return NextResponse.json(users);
};

export const getUserBugStatistics = async (req: NextRequest) => {
  const userService = new UsersService();
  const userStats = await userService.getUserBugStatistics(req);
  return NextResponse.json(userStats);
};

export const getAssigneeBugStatistics = async (req: NextRequest) => {
  const userService = new UsersService();
  const assigneeStats = await userService.getAssigneeBugStatistics(req);
  return NextResponse.json(assigneeStats);
};
