import apiService from "../../../utility/apiService.js";

export const registerUser = async (fullName, email, password, coverImage) => {
  const response = await apiService.doApiCall({
    method: "POST",
    apiEndPoint: "registerUser",
    reqAction: "registerUser",
    apiService: "flikt",
    payload: {
      fullName: fullName,
      email: email,
      password: password,
      coverImage: coverImage,
    },
  });

  return response;
};


export const loginUser = async (email, password) => {
  const response = await apiService.doApiCall({
    method: "POST",
    apiEndPoint: "loginUser",
    reqAction: "loginUser",
    apiService: "flikt",
    payload: {
      email: email,
      password: password
    },
  });

  return response;
};


export const logoutUser = async () => {
  const response = await apiService.doApiCall({
    method: "POST",
    apiEndPoint: "logoutUser",
    reqAction: "logoutUser",
    apiService: "flikt",
    payload: {},
  });

  return response;
};