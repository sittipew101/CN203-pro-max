export const THEME_KEY = "cn203-theme";

/** รันใน <head> ก่อนวาดหน้าแรก กันหน้าจอกะพริบขาวตอนเปิดโหมดมืด */
export const themeScript = `try{var t=localStorage.getItem("${THEME_KEY}")}catch(e){}document.documentElement.classList.toggle("dark",t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches)`;
