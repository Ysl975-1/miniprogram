// utils/store.js - 购物车工具
function getCart() { return wx.getStorageSync("cart") || [] }
function saveCart(cart) { wx.setStorageSync("cart", cart) }
function formatPrice(n) { return "¥" + Number(n).toFixed(2) }
module.exports = { getCart, saveCart, formatPrice }
