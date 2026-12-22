import { Poppins } from "next/font/google";

// Used by the landing page and the account pages. The dashboard keeps Manrope.
export const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});
