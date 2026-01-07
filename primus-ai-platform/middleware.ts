import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: {
    signIn: "/login",
  },
});

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/tools/:path*",
    "/tools/:path*",
    // "/api/ollama/:path*", - Handled in route handlers for flexibility
    // Exclude /api/auth since it handles login
  ],
};







