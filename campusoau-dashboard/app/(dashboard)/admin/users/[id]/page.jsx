import UserDetail from "@/components/users/UserDetail";
export default async function AdminUserPage({ params }) {
  const { id } = await params;
  return <UserDetail id={id} />;
}
