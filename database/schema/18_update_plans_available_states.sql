-- idempotent updates to set available_states for seeded plans
update plans set available_states = '{"Maharashtra","Karnataka","Delhi"}' where slug = 'dental-complete';
update plans set available_states = '{"Tamil Nadu","Kerala"}' where slug = 'dental-essential';
update plans set available_states = '{"Gujarat","Maharashtra"}' where slug = 'vision-360';
update plans set available_states = '{"Punjab","Haryana"}' where slug = 'vision-basic';
update plans set available_states = '{"Uttar Pradesh","Bihar"}' where slug = 'life-50k';
update plans set available_states = '{"Maharashtra","Delhi"}' where slug = 'life-250k';
update plans set available_states = '{"Karnataka","Telangana"}' where slug = 'disability-plus';
update plans set available_states = '{"Maharashtra","Goa"}' where slug = 'disability-complete';
update plans set available_states = '{"Rajasthan","Gujarat"}' where slug = 'accident-advantage';
update plans set available_states = '{"Kerala","Tamil Nadu"}' where slug = 'hospital-guard';
update plans set available_states = '{"Maharashtra","Karnataka","Delhi"}' where slug = 'critical-shield';
update plans set available_states = '{"Maharashtra"}' where slug = 'supplemental-flex';
