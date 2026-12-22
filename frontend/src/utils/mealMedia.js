const DISH_IMAGES = {
  thali: '/media/dishes/thali.jpg',
  dosa: '/media/dishes/dosa.jpg',
  biryani: '/media/dishes/biryani.jpg',
  chai: '/media/dishes/chai.jpg',
  tiffinBoxes: '/media/dishes/tiffin-boxes.jpg',
  chefPlating: '/media/dishes/chef-plating.jpg',
  pickupCounter: '/media/dishes/pickup-counter.jpg',
  campusHub: '/media/dishes/campus-hub.jpg',
};

export function getMealImage(name = '') {
  const n = name.toLowerCase();
  if (n.includes('dosa') || n.includes('idli') || n.includes('vada') || n.includes('pongal') || n.includes('tiffin')) {
    return DISH_IMAGES.dosa;
  }
  if (n.includes('biryani') || n.includes('rice') || n.includes('pulao') || n.includes('rajma') || n.includes('khichdi')) {
    return DISH_IMAGES.biryani;
  }
  if (n.includes('chai') || n.includes('coffee') || n.includes('tea') || n.includes('poha') || n.includes('samosa') || n.includes('kachori') || n.includes('maggi') || n.includes('bajji') || n.includes('jalebi') || n.includes('chaas')) {
    return DISH_IMAGES.chai;
  }
  if (n.includes('thali') || n.includes('paneer') || n.includes('dal') || n.includes('roti') || n.includes('paratha') || n.includes('chole') || n.includes('kulche') || n.includes('kadhi')) {
    return DISH_IMAGES.thali;
  }
  return DISH_IMAGES.tiffinBoxes;
}

export function getRestaurantImage(name = '') {
  const n = name.toLowerCase();
  if (n.includes('dakshin') || n.includes('madras') || n.includes('tiffin')) {
    return DISH_IMAGES.dosa;
  }
  if (n.includes('vellore') || n.includes('spice') || n.includes('biryani')) {
    return DISH_IMAGES.biryani;
  }
  if (n.includes('marwari') || n.includes('rasoi')) {
    return DISH_IMAGES.thali;
  }
  if (n.includes('freshbowls')) {
    return DISH_IMAGES.tiffinBoxes;
  }
  return DISH_IMAGES.chefPlating;
}

export function getCampusImage(name = '') {
  const n = name.toLowerCase();
  if (n.includes('bombay') || n.includes('iitb')) {
    return '/media/logos/iitb.png';
  }
  if (n.includes('madras') || n.includes('iitm')) {
    return '/media/logos/iitm.png';
  }
  if (n.includes('vellore') || n.includes('vit')) {
    return '/media/logos/vit.png';
  }
  if (n.includes('pilani') || n.includes('bits')) {
    return '/media/logos/bits.png';
  }
  return '/media/logos/iitb.png';
}

export default DISH_IMAGES;
