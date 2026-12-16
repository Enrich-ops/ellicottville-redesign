const legacy = {
  '/listing/the-maples':'/', '/month':'/booking', '/en/home':'/',
  '/en/our-story':'/#home', '/en/gallery':'/#gallery', '/en/reviews':'/#reviews',
  '/en/map':'/#location', '/en/contact':'/#contact', '/en/weddings':'/blog/ellicottville-wedding-guest-house-rental',
  '/en/availability':'/booking', '/en/the-maples---ellicottville-rental':'/', '/en/overview':'/'
};
for (const lang of 'da ja ru fr pt pl de ko zh fi it zt ro nl sv'.split(' ')) {
  legacy['/'+lang]='/';
  legacy['/'+lang+'/home']='/';
}
export default {
  output:'standalone',
  async redirects(){
    return Object.entries(legacy).map(([source,destination])=>({source,destination,permanent:true}));
  }
};
