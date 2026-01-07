import { DefaultSession } from "next-auth"

declare module "next-auth" {
    /**
     * Returned by `useSession`, `getSession` and received as a prop on the `SessionProvider` React Context
     */
    interface Session {
        user: {
            id: string
            credits: number
        } & DefaultSession["user"]
    }

    interface User {
        credits: number
        // id is already in User
    }
}

declare module "next-auth/jwt" {
    interface JWT {
        id: string
        credits: number
    }
}
