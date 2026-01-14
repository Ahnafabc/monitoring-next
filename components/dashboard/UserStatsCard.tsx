"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ChevronDown, ChevronUp, UserCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface UserStatsCardProps {
  user: {
    name: string;
    email: string;
    role: number;
  };
}

const getRoleName = (role: number) => {
  switch (role) {
    case 1:
      return "Admin";
    case 2:
      return "Manager";
    case 3:
      return "Employee";
    default:
      return "Unknown";
  }
};

const getRoleColor = (role: number) => {
  switch (role) {
    case 1:
      return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400";
    case 2:
      return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400";
    case 3:
      return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400";
    default:
      return "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400";
  }
};

export function UserStatsCard({ user }: UserStatsCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <Card className="transition-all duration-200 hover:shadow-md">
      <CardHeader 
        className="cursor-pointer flex flex-row items-center justify-between p-4 space-y-0" 
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-3">
           <div className="bg-primary/10 p-2 rounded-full">
             <UserCircle className="h-5 w-5 text-primary" />
           </div>
           <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <CardTitle className="text-base font-semibold">
                   {user.name}
                </CardTitle>
                {!isExpanded && (
                  <span className={`text-xs px-2 py-0.5 rounded-full ${getRoleColor(user.role)}`}>
                    {getRoleName(user.role)}
                  </span>
                )}
              </div>
              {!isExpanded && (
                  <CardDescription className="text-xs mt-0.5">
                    {user.email}
                  </CardDescription>
              )}
              {isExpanded && (
                <CardDescription className="text-xs mt-0.5">
                  User Details
                </CardDescription>
               )}
           </div>
        </div>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
          {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </Button>
      </CardHeader>
      
      {isExpanded && (
        <CardContent className="px-4 pb-4 pt-0">
          <div className="grid gap-4 md:grid-cols-3 pt-2 border-t mt-2">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Name</p>
              <p className="text-sm font-medium mt-1">{user.name}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Email</p>
              <p className="text-sm font-medium mt-1">{user.email}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Role</p>
              <div className="mt-1">
                <span
                  className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${getRoleColor(
                    user.role
                  )}`}
                >
                  {getRoleName(user.role)}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      )}
    </Card>
  );
}
