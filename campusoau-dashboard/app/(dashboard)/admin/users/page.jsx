import { Suspense } from "react";
import UsersManager from "@/components/users/UsersManager";
import { LoadingBlock } from "@/components/ui/States";
export default function AdminUsersPage() { return <Suspense fallback={<LoadingBlock />}><UsersManager /></Suspense>; }
