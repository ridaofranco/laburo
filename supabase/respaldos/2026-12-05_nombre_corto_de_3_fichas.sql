update staff_app.marketplace_profiles p set display_name=v.n, slug=v.s from (values
 ('tralega-traducciones-legales-e-interpretes-judiciales','TRALEGA','tralega'),
 ('cruz-roja-colombiana-seccional-cundinamarca-y-bogota','Cruz Roja Cundinamarca y Bogotá','cruz-roja-cundinamarca-y-bogota'),
 ('atitrans-bus-rental-promotora-turistica-guatemala','Atitrans Bus Rental','atitrans-bus-rental')) as v(old,n,s)
where p.slug=v.old and not exists (select 1 from staff_app.marketplace_profiles q where q.slug=v.s) returning p.slug
