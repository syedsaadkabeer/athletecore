import { Poppins } from "next/font/google";

// Used by the landing page, the account pages and the dashboard.
export const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});
