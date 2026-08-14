import { eq } from "drizzle-orm";
import { Router, type IRouter } from "express";
import { db, usersTable } from "@workspace/db";
import {
  DemoLoginBody,
  DemoLoginResponse,
  ListDemoUsersResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

const descriptions = {
  TOURIST: "Plan with more confidence and keep safety in view.",
  RESPONDER: "See response readiness from the field perspective.",
  ADMIN: "Keep the safety operation aligned and prepared.",
} as const;

function dashboardPath(role: string): string {
  if (role === "TOURIST") return "/dashboard/tourist";
  if (role === "RESPONDER") return "/dashboard/responder";
  return "/dashboard/admin";
}

router.get("/demo-users", async (_req, res): Promise<void> => {
  const users = await db.select().from(usersTable).orderBy(usersTable.id);
  const data = users.map((user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    description:
      descriptions[user.role as keyof typeof descriptions] ??
      "PRAHAAR foundation account.",
  }));
  res.json(ListDemoUsersResponse.parse(data));
});

router.post("/demo-login", async (req, res): Promise<void> => {
  const parsed = DemoLoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Enter one of the demo account emails." });
    return;
  }

  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, parsed.data.email.toLowerCase()))
    .limit(1);

  if (!user) {
    res.status(400).json({ error: "That email is not a PRAHAAR demo account." });
    return;
  }

  res.json(
    DemoLoginResponse.parse({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        description:
          descriptions[user.role as keyof typeof descriptions] ??
          "PRAHAAR foundation account.",
      },
      dashboardPath: dashboardPath(user.role),
    }),
  );
});

export default router;