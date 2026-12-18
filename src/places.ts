import { lgas, states } from './data.ts';

/**
 * A checkout location shoppers already name: a city, town, estate, or neighborhood
 * used on Nigerian ecommerce platforms.
 * `area` is the wider place used to group it, such as Ikeja or Ibadan.
 * `lga` is set only when the place sits in that one LGA.
 */
export interface Place {
  name: string;
  state: string;
  stateCode: string;
  lga?: string;
  area?: string;
}

type Seed = {
  state: string;
  lga?: string;
  area?: string;
  names: string[];
};

function at(state: string, names: string[], lga?: string, area?: string): Seed {
  return {
    state,
    names,
    ...(lga ? { lga } : {}),
    ...(area ? { area } : {}),
  };
}

const seeds: Seed[] = [
  // Abia
  at('Abia', ['Aba']),
  at('Abia', ['Ariaria', 'Asa Road', 'Port Harcourt Road', 'Faulks Road'], 'Aba South', 'Aba'),
  at('Abia', ['Ogbor Hill'], 'Aba North', 'Aba'),
  at('Abia', ['Umuahia']),
  at('Abia', ['Ohafia'], 'Ohafia'),
  at('Abia', ['Arochukwu'], 'Arochukwu'),

  // Adamawa
  at('Adamawa', ['Yola']),
  at('Adamawa', ['Jimeta'], 'Yola North'),
  at('Adamawa', ['Mubi']),
  at('Adamawa', ['Numan'], 'Numan'),
  at('Adamawa', ['Gombi'], 'Gombi'),
  at('Adamawa', ['Hong'], 'Hong'),
  at('Adamawa', ['Ganye'], 'Ganye'),
  at('Adamawa', ['Michika'], 'Michika'),
  at('Adamawa', ['Madagali'], 'Madagali'),
  at('Adamawa', ['Mayo Belwa'], 'Mayo Belwa'),
  at('Adamawa', ['Girei']),
  at('Adamawa', ['Fufore'], 'Fufore'),

  // Akwa Ibom
  at('Akwa Ibom', ['Uyo'], 'Uyo'),
  at('Akwa Ibom', ['Ewet Housing', 'Nwaniba', 'Osong Ama', 'Shelter Afrique', 'Abak Road'], 'Uyo', 'Uyo'),
  at('Akwa Ibom', ['Itam'], 'Itu'),
  at('Akwa Ibom', ['Eket'], 'Eket'),
  at('Akwa Ibom', ['Oron'], 'Oron'),
  at('Akwa Ibom', ['Ikot Ekpene'], 'Ikot Ekpene'),
  at('Akwa Ibom', ['Abak'], 'Abak'),
  at('Akwa Ibom', ['Etinan'], 'Etinan'),
  at('Akwa Ibom', ['Ikot Abasi'], 'Ikot Abasi'),

  // Anambra
  at('Anambra', ['Awka'], 'Awka South'),
  at('Anambra', ['Amawbia'], 'Awka South'),
  at('Anambra', ['Onitsha']),
  at('Anambra', ['Main Market', 'GRA', 'Awka Road'], 'Onitsha North', 'Onitsha'),
  at('Anambra', ['Fegge', 'Upper Iweka'], 'Onitsha South', 'Onitsha'),
  at('Anambra', ['Nkpor', 'Obosi'], 'Idemili North'),
  at('Anambra', ['Nnewi']),
  at('Anambra', ['Ekwulobia'], 'Aguata'),
  at('Anambra', ['Ihiala'], 'Ihiala'),
  at('Anambra', ['Oraifite', 'Ozubulu'], 'Ekwusigo'),
  at('Anambra', ['Otuocha'], 'Anambra East'),

  // Bauchi
  at('Bauchi', ['Bauchi'], 'Bauchi'),
  at('Bauchi', ['Azare'], 'Katagum'),
  at('Bauchi', ['Misau'], 'Misau'),
  at('Bauchi', ['Ningi'], 'Ningi'),
  at('Bauchi', ['Toro'], 'Toro'),
  at('Bauchi', ['Dass'], 'Dass'),
  at('Bauchi', ["Jama'are"], "Jama'are"),
  at('Bauchi', ['Tafawa Balewa'], 'Tafawa Balewa'),

  // Bayelsa
  at('Bayelsa', ['Yenagoa'], 'Yenagoa'),
  at('Bayelsa', ['Brass'], 'Brass'),
  at('Bayelsa', ['Nembe'], 'Nembe'),
  at('Bayelsa', ['Ogbia', 'Otuoke'], 'Ogbia'),
  at('Bayelsa', ['Sagbama'], 'Sagbama'),
  at('Bayelsa', ['Amassoma'], 'Southern Ijaw'),
  at('Bayelsa', ['Kaiama'], 'Kolokuma/Opokuma'),

  // Benue
  at('Benue', ['Makurdi'], 'Makurdi'),
  at('Benue', ['High Level', 'Wurukum', 'North Bank', 'Wadata', 'Modern Market'], 'Makurdi', 'Makurdi'),
  at('Benue', ['Gboko'], 'Gboko'),
  at('Benue', ['Otukpo'], 'Otukpo'),
  at('Benue', ['Katsina-Ala'], 'Katsina-Ala'),
  at('Benue', ['Vandeikya'], 'Vandeikya'),
  at('Benue', ['Adikpo'], 'Kwande'),
  at('Benue', ['Zaki Biam'], 'Ukum'),
  at('Benue', ['Aliade'], 'Gwer East'),

  // Borno
  at('Borno', ['Maiduguri'], 'Maiduguri'),
  at('Borno', ['Monday Market', 'Custom', 'GRA', 'Gwange'], 'Maiduguri', 'Maiduguri'),
  at('Borno', ['Bulumkutu'], 'Jere', 'Maiduguri'),
  at('Borno', ['Bama'], 'Bama'),
  at('Borno', ['Biu'], 'Biu'),
  at('Borno', ['Monguno'], 'Monguno'),
  at('Borno', ['Konduga'], 'Konduga'),

  // Cross River
  at('Cross River', ['Calabar']),
  at('Cross River', ['Marian', 'Watt', 'State Housing', 'Parliamentary'], 'Calabar Municipal', 'Calabar'),
  at('Cross River', ['Diamond Hill', 'Anantigha', 'Hawkins'], 'Calabar South', 'Calabar'),
  at('Cross River', ['Ikom'], 'Ikom'),
  at('Cross River', ['Ogoja'], 'Ogoja'),
  at('Cross River', ['Obudu'], 'Obudu'),
  at('Cross River', ['Ugep'], 'Yakuur'),
  at('Cross River', ['Akamkpa'], 'Akamkpa'),

  // Delta
  at('Delta', ['Asaba'], 'Oshimili South'),
  at('Delta', ['Okpanam'], 'Oshimili North'),
  at('Delta', ['Warri']),
  at('Delta', ['GRA', 'Enerhen', 'Okumagba'], 'Warri South', 'Warri'),
  at('Delta', ['Effurun', 'Ekpan', 'PTI'], 'Uvwie'),
  at('Delta', ['Ughelli'], 'Ughelli North'),
  at('Delta', ['Sapele'], 'Sapele'),
  at('Delta', ['Agbor'], 'Ika South'),
  at('Delta', ['Ozoro'], 'Isoko North'),
  at('Delta', ['Oleh'], 'Isoko South'),
  at('Delta', ['Abraka'], 'Ethiope East'),
  at('Delta', ['Oghara'], 'Ethiope West'),
  at('Delta', ['Kwale'], 'Ndokwa West'),
  at('Delta', ['Burutu'], 'Burutu'),
  at('Delta', ['Patani'], 'Patani'),
  at('Delta', ['Udu'], 'Udu'),

  // Ebonyi
  at('Ebonyi', ['Abakaliki'], 'Abakaliki'),
  at('Ebonyi', ['Afikpo']),
  at('Ebonyi', ['Ezzamgbo'], 'Ohaukwu'),
  at('Ebonyi', ['Onueke'], 'Ezza South'),
  at('Ebonyi', ['Ikwo'], 'Ikwo'),
  at('Ebonyi', ['Onicha'], 'Onicha'),
  at('Ebonyi', ['Unwana'], 'Afikpo North'),

  // Edo
  at('Edo', ['Benin City']),
  at('Edo', ['GRA', 'Ring Road', 'Kings Square', 'Iyaro', 'Akpakpava', 'Sapele Road', 'New Benin'], 'Oredo', 'Benin City'),
  at('Edo', ['Uselu'], 'Egor', 'Benin City'),
  at('Edo', ['Ugbowo', 'University of Benin'], 'Ovia North-East', 'Benin City'),
  at('Edo', ['Aduwawa', 'Ikpoba Hill', 'Upper Sakponba'], 'Ikpoba Okha', 'Benin City'),
  at('Edo', ['Ekpoma'], 'Esan West'),
  at('Edo', ['Auchi'], 'Etsako West'),
  at('Edo', ['Uromi'], 'Esan North-East'),
  at('Edo', ['Irrua'], 'Esan Central'),
  at('Edo', ['Sabongida Ora'], 'Owan West'),
  at('Edo', ['Okada'], 'Ovia South-West'),
  at('Edo', ['Igueben'], 'Igueben'),

  // Ekiti
  at('Ekiti', ['Ado-Ekiti'], 'Ado Ekiti'),
  at('Ekiti', ['Fajuyi', 'Ajilosun', 'Odo Ado'], 'Ado Ekiti', 'Ado-Ekiti'),
  at('Ekiti', ['Ikere'], 'Ikere'),
  at('Ekiti', ['Ijero'], 'Ijero'),
  at('Ekiti', ['Ikole'], 'Ikole'),
  at('Ekiti', ['Aramoko'], 'Ekiti West'),
  at('Ekiti', ['Omuo'], 'Ekiti East'),
  at('Ekiti', ['Ise'], 'Ise/Orun'),
  at('Ekiti', ['Oye'], 'Oye'),
  at('Ekiti', ['Emure'], 'Emure'),

  // Enugu
  at('Enugu', ['Enugu']),
  at('Enugu', ['Independence Layout', 'GRA', 'Ogui', 'Asata', 'Coal Camp'], 'Enugu North', 'Enugu'),
  at('Enugu', ['Uwani', 'Achara Layout', 'New Haven'], 'Enugu South', 'Enugu'),
  at('Enugu', ['Trans Ekulu', 'Abakpa', 'Emene', 'Thinkers Corner'], 'Enugu East', 'Enugu'),
  at('Enugu', ['Nsukka'], 'Nsukka'),
  at('Enugu', ['9th Mile'], 'Udi'),
  at('Enugu', ['Agbani'], 'Nkanu West'),
  at('Enugu', ['Oji River'], 'Oji River'),
  at('Enugu', ['Awgu'], 'Awgu'),

  // Gombe
  at('Gombe', ['Gombe'], 'Gombe'),
  at('Gombe', ['Pantami', 'Bolari', 'GRA'], 'Gombe', 'Gombe'),
  at('Gombe', ['Kumo'], 'Akko'),
  at('Gombe', ['Billiri'], 'Billiri'),
  at('Gombe', ['Kaltungo'], 'Kaltungo'),
  at('Gombe', ['Bajoga'], 'Funakaye'),
  at('Gombe', ['Dukku'], 'Dukku'),
  at('Gombe', ['Deba'], 'Yamaltu/Deba'),

  // Imo
  at('Imo', ['Owerri']),
  at('Imo', ['Douglas', 'Wetheral', 'Ikenegbu', 'Aladinma', 'World Bank', 'Amakohia'], 'Owerri Municipal', 'Owerri'),
  at('Imo', ['Nekede', 'Ihiagwa'], 'Owerri West', 'Owerri'),
  at('Imo', ['Orlu'], 'Orlu'),
  at('Imo', ['Okigwe'], 'Okigwe'),
  at('Imo', ['Oguta'], 'Oguta'),
  at('Imo', ['Mbaise']),

  // Jigawa
  at('Jigawa', ['Dutse'], 'Dutse'),
  at('Jigawa', ['Hadejia'], 'Hadejia'),
  at('Jigawa', ['Gumel'], 'Gumel'),
  at('Jigawa', ['Birnin Kudu'], 'Birnin Kudu'),
  at('Jigawa', ['Kazaure'], 'Kazaure'),
  at('Jigawa', ['Ringim'], 'Ringim'),
  at('Jigawa', ['Jahun'], 'Jahun'),
  at('Jigawa', ['Kafin Hausa'], 'Kafin Hausa'),

  // Kaduna
  at('Kaduna', ['Kaduna']),
  at('Kaduna', ['Ungwan Rimi', 'Malali', 'Kawo', 'Ungwan Dosa', 'Kabala', 'GRA'], 'Kaduna North', 'Kaduna'),
  at('Kaduna', ['Barnawa', 'Kakuri', 'Tudun Wada'], 'Kaduna South', 'Kaduna'),
  at('Kaduna', ['Sabon Tasha', 'Narayi', 'Television', 'Gonin Gora'], 'Chikun', 'Kaduna'),
  at('Kaduna', ['Rigasa'], 'Igabi', 'Kaduna'),
  at('Kaduna', ['Zaria'], 'Zaria'),
  at('Kaduna', ['Sabon Gari', 'Samaru'], 'Sabon Gari', 'Zaria'),
  at('Kaduna', ['Kafanchan'], "Jema'a"),
  at('Kaduna', ['Kagoro'], 'Kaura'),
  at('Kaduna', ['Zonkwa'], 'Zangon Kataf'),
  at('Kaduna', ['Kachia'], 'Kachia'),
  at('Kaduna', ['Birnin Gwari'], 'Birnin Gwari'),

  // Kano
  at('Kano', ['Kano']),
  at('Kano', ['Fagge', 'Sabon Gari'], 'Fagge', 'Kano'),
  at('Kano', ['Bompai', 'Brigade', 'Hotoro'], 'Nasarawa', 'Kano'),
  at('Kano', ['Zoo Road'], 'Tarauni', 'Kano'),
  at('Kano', ['Gwale', 'Sharada', 'Gyadi-Gyadi'], 'Gwale', 'Kano'),
  at('Kano', ['Kantin Kwari', 'Kurmi Market', 'Kofar Mata'], 'Kano Municipal', 'Kano'),
  at('Kano', ['Ungogo'], 'Ungogo'),
  at('Kano', ['Dorayi'], 'Kumbotso', 'Kano'),
  at('Kano', ['Bichi'], 'Bichi'),
  at('Kano', ['Wudil'], 'Wudil'),
  at('Kano', ['Gwarzo'], 'Gwarzo'),
  at('Kano', ['Rano'], 'Rano'),
  at('Kano', ['Dambatta'], 'Dambatta'),
  at('Kano', ['Kura'], 'Kura'),

  // Katsina
  at('Katsina', ['Katsina'], 'Katsina'),
  at('Katsina', ['Funtua'], 'Funtua'),
  at('Katsina', ['Daura'], 'Daura'),
  at('Katsina', ['Malumfashi'], 'Malumfashi'),
  at('Katsina', ['Kankia'], 'Kankia'),
  at('Katsina', ['Dutsin Ma'], 'Dutsin Ma'),
  at('Katsina', ['Jibia'], 'Jibia'),
  at('Katsina', ['Bakori'], 'Bakori'),

  // Kebbi
  at('Kebbi', ['Birnin Kebbi'], 'Birnin Kebbi'),
  at('Kebbi', ['Argungu'], 'Argungu'),
  at('Kebbi', ['Yauri'], 'Yauri'),
  at('Kebbi', ['Zuru'], 'Zuru'),
  at('Kebbi', ['Jega'], 'Jega'),
  at('Kebbi', ['Koko'], 'Koko/Besse'),
  at('Kebbi', ['Bagudo'], 'Bagudo'),

  // Kogi
  at('Kogi', ['Lokoja'], 'Lokoja'),
  at('Kogi', ['Okene'], 'Okene'),
  at('Kogi', ['Kabba'], 'Kabba/Bunu'),
  at('Kogi', ['Idah'], 'Idah'),
  at('Kogi', ['Ankpa'], 'Ankpa'),
  at('Kogi', ['Anyigba'], 'Dekina'),
  at('Kogi', ['Ajaokuta'], 'Ajaokuta'),
  at('Kogi', ['Isanlu'], 'Yagba East'),
  at('Kogi', ['Ogori'], 'Ogori/Magongo'),

  // Kwara
  at('Kwara', ['Ilorin']),
  at('Kwara', ['GRA', 'Taiwo', 'Adewole', 'Oja Oba'], 'Ilorin West', 'Ilorin'),
  at('Kwara', ['Fate', 'Tanke'], 'Ilorin South', 'Ilorin'),
  at('Kwara', ['Offa'], 'Offa'),
  at('Kwara', ['Omu Aran'], 'Irepodun'),
  at('Kwara', ['Jebba'], 'Moro'),
  at('Kwara', ['Patigi'], 'Pategi'),
  at('Kwara', ['Lafiagi'], 'Edu'),

  // Lagos
  at('Lagos', ['Ikeja'], 'Ikeja'),
  at(
    'Lagos',
    [
      'Allen Avenue',
      'Adeniyi Jones',
      'Alausa',
      'Computer Village',
      'GRA',
      'Murtala Muhammed Airport',
      'Opebi',
      'Oba Akran',
      'Oregun',
      'Agidingbi',
      'Anifowoshe',
      'Toyin Street',
      'Awolowo Way',
      'Berger',
    ],
    'Ikeja',
    'Ikeja',
  ),
  at('Lagos', ['Ogba'], 'Ikeja'),
  at('Lagos', ['Akilo Road', 'College Road', 'Acme Road', 'Wemco Road', 'Oke Ira'], 'Ikeja', 'Ogba'),
  at('Lagos', ['Ojodu'], 'Ikeja'),
  at('Lagos', ['Omole Phase 1', 'Omole Phase 2'], 'Ikeja', 'Ojodu'),
  at('Lagos', ['Agege'], 'Agege'),
  at('Lagos', ['Dopemu', 'Orile Agege', 'Pen Cinema', 'Old Abeokuta Road', 'Mangoro', 'Abattoir'], 'Agege', 'Agege'),
  at('Lagos', ['Ifako', 'Ijaiye', 'Fagba', 'Iju', 'Ishaga', 'Obawole', 'Ojokoro', 'New Oko-Oba'], 'Ifako-Ijaiye'),
  at(
    'Lagos',
    [
      'Ikotun',
      'Igando',
      'Egbeda',
      'Idimu',
      'Ayobo',
      'Ipaja',
      'Iyana Ipaja',
      'Abule Egba',
      'Shasha',
      'Akowonjo',
      'Egbe',
      'Ijegun',
      'Baruwa',
      'Gowon Estate',
      'Isheri Olofin',
    ],
    'Alimosho',
  ),
  at('Lagos', ['Meiran', 'Ajasa', 'Command', 'Ekoro'], 'Alimosho', 'Abule Egba'),
  at('Lagos', ['Aboru', 'Abesan', 'Ikola'], 'Alimosho', 'Iyana Ipaja'),
  at('Lagos', ['Festac Town', 'Satellite Town', 'Mile 2', 'Amuwo-Odofin', 'Mazamaza', 'Abule Ado', 'Apple Junction'], 'Amuwo-Odofin'),
  at('Lagos', ['1st Avenue', '2nd Avenue', '3rd Avenue', '4th Avenue', '5th Avenue', '7th Avenue', '23 Road'], 'Amuwo-Odofin', 'Festac Town'),
  at(
    'Lagos',
    ['Ojo', 'Alaba International', 'Trade Fair', 'Okokomaiko', 'Iyana Iba', 'Ajangbadi', 'Alakija', 'Ojo Barracks', 'Iba', 'LASU', 'Ijanikin', 'Igbo Elerin', 'Volks'],
    'Ojo',
  ),
  at('Lagos', ['Badagry', 'Ajara', 'Topo', 'Seme Border', 'Iworo'], 'Badagry'),
  at('Lagos', ['Ajegunle', 'Amukoko', 'Olodi', 'Boundary', 'Tolu', 'Wilmer', 'Alayabiagba'], 'Ajeromi-Ifelodun'),
  at('Lagos', ['Apapa', 'Apapa GRA', 'Kirikiri', 'Tin Can Island', 'Wharf Road', 'Liverpool', 'Creek Road', 'Ijora'], 'Apapa'),
  at('Lagos', ['Yaba', 'Ebute Metta', 'Oyingbo', 'Otto', 'Iddo', 'Makoko'], 'Lagos Mainland'),
  at(
    'Lagos',
    [
      'Sabo',
      'Tejuosho',
      'Alagomeji',
      'Adekunle',
      'Onike',
      'Abule Oja',
      'University of Lagos',
      'Yaba College of Technology',
      'Herbert Macaulay Way',
      'Jibowu',
      'Akoka',
      'Iwaya',
    ],
    'Lagos Mainland',
    'Yaba',
  ),
  at('Lagos', ['Lagos Island'], 'Lagos Island'),
  at(
    'Lagos',
    ['Marina', 'CMS', 'Tinubu', 'Balogun', 'Idumota', 'Adeniji Adele', 'Tafawa Balewa Square', 'Onikan', 'Sura', 'Broad Street', 'Campos', 'Isale Eko', 'Oke Arin', 'Epetedo', 'Obalende'],
    'Lagos Island',
    'Lagos Island',
  ),
  at('Lagos', ['Victoria Island', 'Ikoyi', 'Lekki', 'Ajah'], 'Eti-Osa'),
  at(
    'Lagos',
    ['Adeola Odeku', 'Ahmadu Bello Way', 'Kofo Abayomi', 'Akin Adesola', 'Bishop Oluwole', 'Adetokunbo Ademola', 'Ajose Adeogun', 'Bishop Aboyade Cole', 'Ozumba Mbadiwe'],
    'Eti-Osa',
    'Victoria Island',
  ),
  at('Lagos', ['Awolowo Road', 'Bourdillon', 'Glover Road', 'Keffi', 'Kingsway', 'Osborne', 'Banana Island', 'Parkview Estate', 'Dolphin Estate'], 'Eti-Osa', 'Ikoyi'),
  at(
    'Lagos',
    ['Lekki Phase 1', 'Admiralty Way', 'Fola Osibo', 'Omorinre Johnson', 'Agungi', 'Ikate', 'Elegushi', 'Osapa London', 'Oniru', 'Maruwa', 'Elf', 'Chevron', 'Igbo Efon', 'Ilasan', 'Jakande'],
    'Eti-Osa',
    'Lekki',
  ),
  at('Lagos', ['Abraham Adesanya', 'Addo Road', 'Badore', 'Sangotedo', 'Victoria Garden City', 'Ikota'], 'Eti-Osa', 'Ajah'),
  at(
    'Lagos',
    ['Ibeju-Lekki', 'Awoyaya', 'Lakowe', 'Bogije', 'Eleko', 'Eputu', 'Oribanwa', 'Abijo', 'Pan-Atlantic University', 'Dangote Refinery', 'Lekki Free Zone'],
    'Ibeju-Lekki',
  ),
  at('Lagos', ['Ketu', 'Mile 12', 'Ojota', 'Magodo', 'Ogudu', 'Maryland', 'Gbagada', 'Owode Onirin', 'Anthony Village'], 'Kosofe'),
  at('Lagos', ['Mende', 'Onigbongbo'], 'Kosofe', 'Maryland'),
  at('Lagos', ['Ifako', 'Pedro', 'Sholuyi', 'Olopomeji', 'Deeper Life'], 'Kosofe', 'Gbagada'),
  at('Lagos', ['Alapere', 'Demurin', 'Ikosi', 'CMD Road'], 'Kosofe', 'Ketu'),
  at('Lagos', ['Magodo Phase 1', 'Magodo Phase 2'], 'Kosofe', 'Magodo'),
  at('Lagos', ['Shomolu', 'Bariga', 'Bajulaiye', 'Palmgrove', 'Onipanu', 'Obanikoro', 'Fadeyi', 'Ilaje', 'Irawo', 'Folagoro'], 'Shomolu'),
  at(
    'Lagos',
    [
      'Surulere',
      'Adeniran Ogunsanya',
      'Aguda',
      'Bode Thomas',
      'Ojuelegba',
      'Lawanson',
      'Masha',
      'Itire',
      'Ijesha',
      'Ogunlana Drive',
      'National Stadium',
      'Iponri',
      'Adelabu',
      'Abule Ijesha',
      'Costain',
      'Shitta',
      'Akerele',
    ],
    'Surulere',
  ),
  at('Lagos', ['Idi Araba']),
  at(
    'Lagos',
    ['Mushin', 'Daleko', 'Palm Avenue', 'Idi Oro', 'Papa Ajao', 'Olateju', 'Ladipo', 'Ilupeju', 'Agege Motor Road', 'Fatai Atere', 'Ilasamaja'],
    'Mushin',
  ),
  at('Lagos', ['Oshodi', 'Isolo', 'Ejigbo'], 'Oshodi-Isolo'),
  at('Lagos', ['Mafoluku', 'Shogunle', 'Bolade', 'Cele', 'Ajao Estate'], 'Oshodi-Isolo', 'Oshodi'),
  at('Lagos', ['Okota', 'Ago Palace', 'Jakande Estate'], 'Oshodi-Isolo', 'Isolo'),
  at('Lagos', ['Bucknor', 'Oke Afa', 'Isheri Osun', 'NNPC Road'], 'Oshodi-Isolo', 'Ejigbo'),
  at('Lagos', ['Ikorodu'], 'Ikorodu'),
  at(
    'Lagos',
    ['Agric', 'Garage', 'Ogolonto', 'Sabo', 'Benson', 'Ebute', 'Igbogbo', 'Baiyeku', 'Ipakodo', 'Odogunyan', 'Gberigbe', 'Offin', 'Owode', 'LASUSTECH'],
    'Ikorodu',
    'Ikorodu',
  ),
  at('Lagos', ['Ijede', 'Imota', 'Itamaga', 'Ita-Oluwo', 'Elepe', 'Eyita', 'Odonla', 'Agbowa'], 'Ikorodu'),
  at('Lagos', ['Epe', 'Eredo', 'Mojoda', 'Poka'], 'Epe'),

  // Nasarawa
  at('Nasarawa', ['Lafia'], 'Lafia'),
  at('Nasarawa', ['Keffi'], 'Keffi'),
  at('Nasarawa', ['Akwanga'], 'Akwanga'),
  at('Nasarawa', ['Nasarawa'], 'Nasarawa'),
  at('Nasarawa', ['Doma'], 'Doma'),
  at('Nasarawa', ['Wamba'], 'Wamba'),
  at('Nasarawa', ['Toto'], 'Toto'),
  at('Nasarawa', ['Nasarawa Eggon'], 'Nasarawa Egon'),
  at('Nasarawa', ['Karu'], 'Karu'),
  at('Nasarawa', ['Mararaba', 'New Karu', 'Masaka', 'Ado'], 'Karu', 'Karu'),

  // Niger
  at('Niger', ['Minna']),
  at('Niger', ['Tunga', 'Maitumbi', 'Kpakungu'], 'Chanchaga', 'Minna'),
  at('Niger', ['Bosso'], 'Bosso', 'Minna'),
  at('Niger', ['Suleja', 'Madalla'], 'Suleja'),
  at('Niger', ['Bida'], 'Bida'),
  at('Niger', ['Kontagora'], 'Kontagora'),
  at('Niger', ['New Bussa'], 'Borgu'),
  at('Niger', ['Lapai'], 'Lapai'),
  at('Niger', ['Mokwa'], 'Mokwa'),

  // Ogun
  at('Ogun', ['Abeokuta']),
  at('Ogun', ['Ibara', 'Kuto', 'Oke Mosan', 'Ake', 'Omida', 'Ita Eko', 'Adatan', 'Idi Aba', 'Oke Ilewo', 'Asero'], 'Abeokuta South', 'Abeokuta'),
  at('Ogun', ['Lafenwa', 'Iberekodo'], 'Abeokuta North', 'Abeokuta'),
  at('Ogun', ['Sagamu'], 'Shagamu'),
  at('Ogun', ['Ogijo'], 'Shagamu'),
  at('Ogun', ['Ijebu Ode'], 'Ijebu Ode'),
  at('Ogun', ['Folagbade'], 'Ijebu Ode', 'Ijebu Ode'),
  at('Ogun', ['Ijebu Igbo', 'Ago Iwoye'], 'Ijebu North'),
  at('Ogun', ['Ikenne', 'Ilishan', 'Iperu'], 'Ikenne'),
  at('Ogun', ['Ode Remo'], 'Remo North'),
  at('Ogun', ['Ota', 'Sango', 'Ijoko', 'Atan', 'Oju Ore', 'Agbara'], 'Ado-Odo/Ota'),
  at('Ogun', ['Ifo', 'Akute', 'Alagbole', 'Ajuwon', 'Alagbado', 'Alakuko', 'Agbado'], 'Ifo'),
  at('Ogun', ['Magboro', 'Mowe', 'Ibafo', 'Ofada', 'Owode', 'Arepo', 'Kobape'], 'Obafemi Owode'),
  at('Ogun', ['Ibese', 'Itori'], 'Ewekoro'),
  at('Ogun', ['Ilaro', 'Oke Odan'], 'Yewa South'),
  at('Ogun', ['Aiyetoro'], 'Yewa North'),

  // Ondo
  at('Ondo', ['Akure']),
  at('Ondo', ['Alagbaka', 'Oja Oba', 'Arakale', 'Ijapo', 'FUTA'], 'Akure South', 'Akure'),
  at('Ondo', ['Oba Ile'], 'Akure North', 'Akure'),
  at('Ondo', ['Owo'], 'Owo'),
  at('Ondo', ['Ondo']),
  at('Ondo', ['Ore'], 'Odigbo'),
  at('Ondo', ['Okitipupa'], 'Okitipupa'),
  at('Ondo', ['Ikare'], 'Akoko North-East'),
  at('Ondo', ['Igbokoda'], 'Ilaje'),
  at('Ondo', ['Idanre'], 'Idanre'),

  // Osun
  at('Osun', ['Osogbo'], 'Osogbo'),
  at('Osun', ['Oja Oba', 'Alekuwodo', 'GRA', 'Ogo Oluwa'], 'Osogbo', 'Osogbo'),
  at('Osun', ['Ile-Ife']),
  at('Osun', ['Mayfair', 'Lagere', 'Obafemi Awolowo University'], 'Ife Central', 'Ile-Ife'),
  at('Osun', ['Ilesa']),
  at('Osun', ['Ede']),
  at('Osun', ['Iwo'], 'Iwo'),
  at('Osun', ['Ikirun'], 'Ifelodun'),
  at('Osun', ['Ikire'], 'Irewole'),
  at('Osun', ['Ila Orangun'], 'Ila'),
  at('Osun', ['Ejigbo'], 'Ejigbo'),
  at('Osun', ['Okuku'], 'Odo Otin'),
  at('Osun', ['Gbongan'], 'Aiyedaade'),

  // Oyo
  at('Oyo', ['Ibadan']),
  at('Oyo', ['Bodija', 'University of Ibadan', 'Agbowo', 'Sango'], 'Ibadan North', 'Ibadan'),
  at('Oyo', ['Mokola', 'Dugbe', 'Adamasingba', 'Jericho', 'Eleyele', 'Onireke'], 'Ibadan North-West', 'Ibadan'),
  at('Oyo', ['Agodi', 'Iwo Road', 'Bashorun', 'Ashi', 'Gate', 'Idi Ape', 'Oje'], 'Ibadan North-East', 'Ibadan'),
  at('Oyo', ['Molete', 'Mapo', 'Beere'], 'Ibadan South-East', 'Ibadan'),
  at('Oyo', ['Challenge', 'Ring Road', 'Oke Ado'], 'Ibadan South-West', 'Ibadan'),
  at('Oyo', ['Apata', 'Omi Adio'], 'Ido', 'Ibadan'),
  at('Oyo', ['Ojoo', 'Moniya'], 'Akinyele', 'Ibadan'),
  at('Oyo', ['Akobo', 'Lalupon', 'New Garage'], 'Lagelu', 'Ibadan'),
  at('Oyo', ['Egbeda', 'Alakia'], 'Egbeda'),
  at('Oyo', ['Oluyole'], 'Oluyole'),
  at('Oyo', ['Ogbomoso']),
  at('Oyo', ['Oyo']),
  at('Oyo', ['Iseyin'], 'Iseyin'),
  at('Oyo', ['Saki']),
  at('Oyo', ['Igbo Ora'], 'Ibarapa Central'),
  at('Oyo', ['Eruwa'], 'Ibarapa East'),
  at('Oyo', ['Igboho'], 'Orelope'),
  at('Oyo', ['Kishi'], 'Irepo'),
  at('Oyo', ['Okeho'], 'Kajola'),
  at('Oyo', ['Fiditi', 'Ilora', 'Awe'], 'Afijio'),

  // Plateau
  at('Plateau', ['Jos']),
  at('Plateau', ['Terminus', 'Tudun Wada', 'Farin Gada', 'Anglo Jos'], 'Jos North', 'Jos'),
  at('Plateau', ['Rayfield', 'Bukuru', 'Vom'], 'Jos South', 'Jos'),
  at('Plateau', ['Barkin Ladi'], 'Barkin Ladi'),
  at('Plateau', ['Pankshin'], 'Pankshin'),
  at('Plateau', ['Shendam'], 'Shendam'),
  at('Plateau', ['Mangu'], 'Mangu'),
  at('Plateau', ['Langtang'], 'Langtang North'),

  // Rivers
  at('Rivers', ['Port Harcourt']),
  at('Rivers', ['Old GRA', 'Diobu', 'Borokiri', 'D-Line', 'Town', 'Abuloma', 'Amadi Ama', 'Ogbunabali'], 'Port Harcourt', 'Port Harcourt'),
  at(
    'Rivers',
    ['Trans Amadi', 'Rumuola', 'Rumuokwuta', 'Rumuigbo', 'Rumuokoro', 'Eliozu', 'Woji', 'Elelenwo', 'Mgbuoba', 'Ada George', 'Choba', 'Alakahia', 'Rukpokwu', 'Elimgbu', 'Eneka', 'Elekahia', 'University of Port Harcourt'],
    'Obio-Akpor',
    'Port Harcourt',
  ),
  at('Rivers', ['Aluu', 'Igwuruta', 'Isiokpo'], 'Ikwerre'),
  at('Rivers', ['Onne', 'Akpajo', 'Eleme'], 'Eleme'),
  at('Rivers', ['Oyigbo'], 'Oyigbo'),
  at('Rivers', ['Okrika'], 'Okrika'),
  at('Rivers', ['Bonny'], 'Bonny'),
  at('Rivers', ['Ahoada'], 'Ahoada East'),
  at('Rivers', ['Bori'], 'Khana'),

  // Sokoto
  at('Sokoto', ['Sokoto']),
  at('Sokoto', ['Runjin Sambo', 'Mabera', 'Arkilla'], undefined, 'Sokoto'),
  at('Sokoto', ['Tambuwal'], 'Tambuwal'),
  at('Sokoto', ['Gwadabawa'], 'Gwadabawa'),
  at('Sokoto', ['Illela'], 'Illela'),
  at('Sokoto', ['Wurno'], 'Wurno'),
  at('Sokoto', ['Bodinga'], 'Bodinga'),
  at('Sokoto', ['Binji'], 'Binji'),
  at('Sokoto', ['Shagari'], 'Shagari'),

  // Taraba
  at('Taraba', ['Jalingo'], 'Jalingo'),
  at('Taraba', ['Wukari'], 'Wukari'),
  at('Taraba', ['Bali'], 'Bali'),
  at('Taraba', ['Takum'], 'Takum'),
  at('Taraba', ['Serti'], 'Gashaka'),
  at('Taraba', ['Ibi'], 'Ibi'),
  at('Taraba', ['Mutum Biyu'], 'Gassol'),
  at('Taraba', ['Gembu'], 'Sardauna'),

  // Yobe
  at('Yobe', ['Damaturu'], 'Damaturu'),
  at('Yobe', ['Potiskum'], 'Potiskum'),
  at('Yobe', ['Gashua'], 'Bade'),
  at('Yobe', ['Nguru'], 'Nguru'),
  at('Yobe', ['Geidam'], 'Geidam'),
  at('Yobe', ['Machina'], 'Machina'),
  at('Yobe', ['Gujba'], 'Gujba'),

  // Zamfara
  at('Zamfara', ['Gusau'], 'Gusau'),
  at('Zamfara', ['Kaura Namoda'], 'Kaura Namoda'),
  at('Zamfara', ['Talata Mafara'], 'Talata Mafara'),
  at('Zamfara', ['Anka'], 'Anka'),
  at('Zamfara', ['Tsafe'], 'Chafe'),
  at('Zamfara', ['Shinkafi'], 'Shinkafi'),
  at('Zamfara', ['Bungudu'], 'Bungudu'),
  at('Zamfara', ['Maru'], 'Maru'),

  // Abuja, the FCT. Mararaba is Nasarawa, so it is not listed here.
  at('Abuja', ['Abuja']),
  at(
    'Abuja',
    [
      'Central Business District',
      'Three Arms Zone',
      'Garki',
      'Garki Area 2',
      'Garki Area 3',
      'Garki Area 11',
      'Wuse',
      'Wuse Zone 2',
      'Wuse Zone 4',
      'Wuse Zone 5',
      'Wuse Zone 6',
      'Maitama',
      'Asokoro',
      'Gwarinpa',
      'Jabi',
      'Utako',
      'Wuye',
      'Mabushi',
      'Katampe',
      'Mpape',
      'Gudu',
      'Durumi',
      'Guzape',
      'Jahi',
      'Kado',
      'Life Camp',
      'Apo',
      'Lokogoma',
      'Galadimawa',
      'Dakwo',
      'Kabusa',
      'Kaura',
      'Games Village',
      'Lugbe',
      'Nyanya',
      'Karu',
    ],
    'Abuja Municipal',
    'Abuja',
  ),
  at('Abuja', ['Kubwa', 'Bwari', 'Dutse', 'Dei-Dei', 'Ushafa'], 'Bwari'),
  at('Abuja', ['Byazhin'], 'Bwari', 'Kubwa'),
  at('Abuja', ['Gwagwalada', 'Zuba', 'Kutunku', 'University of Abuja'], 'Gwagwalada'),
  at('Abuja', ['Kuje'], 'Kuje'),
  at('Abuja', ['Kwali'], 'Kwali'),
  at('Abuja', ['Abaji'], 'Abaji'),
];

function normalizePlace(value: string): string {
  return value.trim().toLowerCase().replace(/-/g, ' ').replace(/\s+/g, ' ');
}

const stateByName = new Map(states.map((state) => [state.name, state]));
const lgaKeys = new Set(lgas.map((lga) => `${lga.state}|${lga.name}`));

export const places: Place[] = seeds.flatMap((seed) => {
  const state = stateByName.get(seed.state);
  if (!state) throw new Error(`Unknown state in places: ${seed.state}`);
  if (seed.lga && !lgaKeys.has(`${seed.state}|${seed.lga}`)) {
    throw new Error(`Unknown LGA ${seed.state} / ${seed.lga}`);
  }
  return seed.names.map((name) => ({
    name,
    state: state.name,
    stateCode: state.code,
    ...(seed.lga ? { lga: seed.lga } : {}),
    ...(seed.area ? { area: seed.area } : {}),
  }));
});

const placeKeys = new Set<string>();
for (const place of places) {
  const key = `${place.state}|${place.area ?? ''}|${normalizePlace(place.name)}`;
  if (placeKeys.has(key)) throw new Error(`Duplicate place ${key}`);
  placeKeys.add(key);
}

/** Dropdown text. A neighborhood is shown with its area, such as "Ikeja (Allen Avenue)". */
export function placeLabel(place: Pick<Place, 'name' | 'area'>): string {
  if (place.area && normalizePlace(place.area) !== normalizePlace(place.name)) {
    return `${place.area} (${place.name})`;
  }
  return place.name;
}

export function placeRank(place: Place, query: string): number {
  const fields = [place.name, place.area ?? '', placeLabel(place)];
  const values = fields.map(normalizePlace).filter((value) => value.length > 0);
  if (values.some((value) => value.startsWith(query))) return 0;
  if (values.some((value) => value.includes(query))) return 1;
  return 2;
}

export { normalizePlace as normalizePlaceName };
