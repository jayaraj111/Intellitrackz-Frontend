import { NavItem } from './nav-item/nav-item';

export const navItems: NavItem[] = [
  {
    navCap: 'Home',
  },
  {
    displayName: 'Dashboard',
    iconName: 'layout-grid-add',
    route: '/dashboard',
  },
  // {
  //   navCap: 'Ui Components',
  // },
  // {
  //   displayName: 'Badge',
  //   iconName: 'archive',
  //   route: '/ui-components/badge',
  // },
  // {
  //   displayName: 'Chips',
  //   iconName: 'info-circle',
  //   route: '/ui-components/chips',
  // },
  // {
  //   displayName: 'Lists',
  //   iconName: 'list-details',
  //   route: '/ui-components/lists',
  // },
  // {
  //   displayName: 'Menu',
  //   iconName: 'file-text',
  //   route: '/ui-components/menu',
  // },
  // {
  //   displayName: 'Tooltips',
  //   iconName: 'file-text-ai',
  //   route: '/ui-components/tooltips',
  // },
  // {
  //   displayName: 'Forms',
  //   iconName: 'clipboard-text',
  //   route: '/ui-components/forms',
  // },
  // {
  //   displayName: 'Tables',
  //   iconName: 'table',
  //   route: '/ui-components/tables',
  // },
  {
    navCap: 'Auth',
  },
  // {
  //   displayName: 'Login',
  //   iconName: 'login',
  //   route: '/authentication/login',
  // },
  {
    displayName: 'Register',
    iconName: 'user-plus',
    route: '/master/users',
  },
  {
    navCap: 'Master',
  },
  {
    displayName: 'Company',
    iconName: 'building-skyscraper',
    route: '/master/company',
  },
  {
    displayName: 'Vehicles',
    iconName: 'bus',
    route: '/master/vehicles',
  },
  {
    displayName: 'Stop',
    iconName: 'map-pins',
    route: '/master/route-stop',
  },
  {
    displayName: 'Route',
    iconName: 'road',
    route: '/master/routes',
  },

  {
    navCap: 'Settings',
  },
  {
    displayName: 'Route Stop Mapping',
    iconName: 'route',
    route: '/master/route-stop-mapping',
  },
  {
    displayName: 'Passenger Allocation',
    iconName: 'trekking',
    route: '/master/passenger-allocation',
  },
   {
    displayName: 'Trip Schedule',
    iconName: 'calendar-stats',
    route: '/settings/trip-schedule',
  },

  {
    navCap: 'Transactional',
  },
  {
    displayName: 'Trip Allocation',
    iconName: 'scooter-electric',
    route: '/settings/trip',
  },
];
