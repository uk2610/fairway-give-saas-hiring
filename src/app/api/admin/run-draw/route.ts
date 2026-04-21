import { POST as runDraw } from "@/app/api/draw/run/route";

export async function POST() {
  return runDraw();
}
