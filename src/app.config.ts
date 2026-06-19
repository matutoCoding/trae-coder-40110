export default defineAppConfig({
  pages: [
    'pages/home/index',
    'pages/schedule/index',
    'pages/recurring/index',
    'pages/billing/index',
    'pages/mine/index',
    'pages/room-detail/index',
    'pages/booking-detail/index',
    'pages/discount-config/index',
    'pages/feeding-checkin/index',
    'pages/pet-profile/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#FF8C42',
    navigationBarTitleText: '宠物寄养酒店',
    navigationBarTextStyle: 'white'
  },
  tabBar: {
    color: '#999999',
    selectedColor: '#FF8C42',
    backgroundColor: '#FFFFFF',
    borderStyle: 'white',
    list: [
      {
        pagePath: 'pages/home/index',
        text: '首页'
      },
      {
        pagePath: 'pages/schedule/index',
        text: '排期'
      },
      {
        pagePath: 'pages/recurring/index',
        text: '周期'
      },
      {
        pagePath: 'pages/billing/index',
        text: '账单'
      },
      {
        pagePath: 'pages/mine/index',
        text: '我的'
      }
    ]
  }
})
