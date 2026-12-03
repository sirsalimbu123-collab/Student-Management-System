import render from "../render.js";
import loginView from "../views/login.js";

export default function loginPageController() {
    return render(loginView, false);
}