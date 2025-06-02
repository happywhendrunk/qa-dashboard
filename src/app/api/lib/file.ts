import fs from "fs/promises";

export const getDataFromPMFile = async () => {
  const path = "./pm_data.json";
  const data = await fs.readFile(path, "utf8");
  const parsedData = JSON.parse(data);
  return parsedData;
};
