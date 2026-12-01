import { configure } from "@testing-library/react";

// CI runners are slower than a laptop, and some tests wait for two chained mutations and a refetch.
// The default one-second limit for waitFor and findBy made those fail there while passing locally,
// and five seconds still ran out for a whole diff drawn while the other test files run beside it.
configure({ asyncUtilTimeout: 10_000 });
