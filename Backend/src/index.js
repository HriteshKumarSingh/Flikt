import { app } from "./app.js";
import { GLOBAL_ENV_DATA } from "./config/env.js";
import { connectDB } from "./db/index.js";

connectDB()
  .then(() => {
    app.on("error", (error) => {
      console.error(
        "An error occouring while listening app to the database :: ",
        error
      );
    });

    app.listen(GLOBAL_ENV_DATA.PORT || 4000, () => {
      console.log(
        `App is successfully connected to the database and listening on :: http://localhost:${
          GLOBAL_ENV_DATA.PORT || 4000
        }`
      );
    });
  })
  .catch((error) => {
    console.error(
      "An error occouring while connecting to the database :: ",
      error
    );
  });
