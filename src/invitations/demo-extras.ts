import type { Gift, QuizQuestion } from "@/contract/extras";
import type { FeatureContent, InvitationLocale } from "@/contract/invitation";

// Textos de muestra de las secciones especiales, los regalos y el quiz.

type Texts = {
  reception: string;
  parents: FeatureContent<"parents">;
  godparents: [string, string, string];
  party: [string, string, string, string];
  story: { title: string; date: string; text: string }[];
  memorial: { names: string[]; message: string };
  tea: Omit<FeatureContent<"teaCeremony">, "time">;
  lodging: { name: string; note: string }[];
  transport: string;
  faq: { question: string; answer: string }[];
  gifts: { name: string; description: string }[];
  quiz: { text: string; options: string[] }[];
  song: { title: string; artist: string; author: string };
  entry: { text: string; author: string };
  table: string;
};

export const demoExtras: Record<InvitationLocale, Texts> = {
  es: {
    reception: "Salón Las Glicinas",
    parents: { one: "Marta Ríos y Héctor Paz", two: "Silvia Luna y Jorge Vera" },
    godparents: ["Carolina y Esteban", "Lucía Paz", "Inés y Ramiro"],
    party: ["Valentina", "Joaquín", "Camila", "Benjamín"],
    story: [
      { title: "La fila de la heladería", date: "Enero de 2020", text: "Los dos queríamos el último cuarto de dulce de leche. Lo compartimos." },
      { title: "La mudanza", date: "2022", text: "Un departamento chico, dos bicicletas y una gata que llegó sola." },
      { title: "La pregunta", date: "El verano pasado", text: "En la misma heladería, con el mismo gusto." },
    ],
    memorial: { names: ["Abuela Elsa", "Abuelo Tito"], message: "Hoy también brindan con nosotros." },
    tea: { place: "Sala principal", relatives: "Padres, abuelos y tíos", note: "Les pedimos llegar diez minutos antes." },
    lodging: [
      { name: "Hotel del Parque", note: "A 10 minutos. Decí que venís a la boda y te hacen precio." },
      { name: "Posada Los Aromos", note: "Al lado de la quinta, ideal para familias." },
    ],
    transport: "A las 3 de la mañana sale una combi desde la fiesta hasta el centro.",
    faq: [
      { question: "¿Hay estacionamiento?", answer: "Sí, sin cargo, en la entrada de la quinta." },
      { question: "¿Puedo ir con chicos?", answer: "Sí. Va a haber un espacio de juegos con cuidadoras." },
    ],
    gifts: [
      { name: "Juego de tazas", description: "De cerámica, para seis." },
      { name: "Manta de lana", description: "Tejida a mano." },
      { name: "Sartén de hierro", description: "Para los panqueques del domingo." },
    ],
    quiz: [
      { text: "¿Dónde se conocieron?", options: ["En una heladería", "En un tren", "En el colegio"] },
      { text: "¿Cómo se llama la gata?", options: ["Pelusa", "Vainilla", "Nube"] },
    ],
    song: { title: "De música ligera", artist: "Soda Stereo", author: "Familia Vera" },
    entry: { text: "¡Que la vida les regale muchos helados compartidos!", author: "Tía Norma" },
    table: "Mesa 4",
  },
  en: {
    reception: "The Wisteria Hall",
    parents: { one: "Laura and David Reed", two: "Helen and Mark Cole" },
    godparents: ["Olivia and James", "Grace Reed", "Sophie and Daniel"],
    party: ["Charlotte", "Ethan", "Amelia", "Leo"],
    story: [
      { title: "The ice cream line", date: "January 2020", text: "We both wanted the last scoop of salted caramel. We shared it." },
      { title: "Moving in", date: "2022", text: "A tiny flat, two bicycles and a cat who invited herself." },
      { title: "The question", date: "Last summer", text: "Same ice cream shop, same flavor." },
    ],
    memorial: { names: ["Grandma Rose", "Grandpa Will"], message: "They are raising a glass with us today." },
    tea: { place: "Main room", relatives: "Parents, grandparents, aunts and uncles", note: "Please arrive ten minutes early." },
    lodging: [
      { name: "Park Hotel", note: "10 minutes away. Mention the wedding for a better rate." },
      { name: "The Garden Inn", note: "Next to the venue, great for families." },
    ],
    transport: "A shuttle leaves the party for the city center at 3 am.",
    faq: [
      { question: "Is there parking?", answer: "Yes, free of charge, at the entrance." },
      { question: "Can I bring children?", answer: "Yes. There will be a play area with sitters." },
    ],
    gifts: [
      { name: "Set of mugs", description: "Ceramic, for six." },
      { name: "Wool blanket", description: "Handwoven." },
      { name: "Cast iron pan", description: "For Sunday pancakes." },
    ],
    quiz: [
      { text: "Where did they meet?", options: ["At an ice cream shop", "On a train", "At school"] },
      { text: "What is the cat called?", options: ["Fluffy", "Vanilla", "Cloud"] },
    ],
    song: { title: "Dancing Queen", artist: "ABBA", author: "The Cole family" },
    entry: { text: "May life bring you many shared ice creams!", author: "Aunt Nora" },
    table: "Table 4",
  },
  pt: {
    reception: "Salão das Glicínias",
    parents: { one: "Marta e Heitor Lima", two: "Sílvia e Jorge Prado" },
    godparents: ["Carolina e Estêvão", "Lúcia Lima", "Inês e Renato"],
    party: ["Valentina", "Joaquim", "Camila", "Davi"],
    story: [
      { title: "A fila da sorveteria", date: "Janeiro de 2020", text: "Nós dois queríamos a última bola de doce de leite. Dividimos." },
      { title: "A mudança", date: "2022", text: "Um apartamento pequeno, duas bicicletas e uma gata que chegou sozinha." },
      { title: "O pedido", date: "No verão passado", text: "Na mesma sorveteria, com o mesmo sabor." },
    ],
    memorial: { names: ["Vó Elza", "Vô Tito"], message: "Hoje também brindam com a gente." },
    tea: { place: "Sala principal", relatives: "Pais, avós e tios", note: "Pedimos que cheguem dez minutos antes." },
    lodging: [
      { name: "Hotel do Parque", note: "A 10 minutos. Diga que vem para o casamento e ganhe desconto." },
      { name: "Pousada do Jardim", note: "Ao lado do sítio, ótima para famílias." },
    ],
    transport: "Às 3 da manhã sai uma van da festa para o centro.",
    faq: [
      { question: "Tem estacionamento?", answer: "Sim, gratuito, na entrada do sítio." },
      { question: "Posso levar crianças?", answer: "Sim. Haverá um espaço de brincadeiras com monitoras." },
    ],
    gifts: [
      { name: "Jogo de xícaras", description: "De cerâmica, para seis." },
      { name: "Manta de lã", description: "Tecida à mão." },
      { name: "Frigideira de ferro", description: "Para as panquecas de domingo." },
    ],
    quiz: [
      { text: "Onde eles se conheceram?", options: ["Em uma sorveteria", "Em um trem", "Na escola"] },
      { text: "Qual é o nome da gata?", options: ["Pelúcia", "Baunilha", "Nuvem"] },
    ],
    song: { title: "Mas que nada", artist: "Jorge Ben Jor", author: "Família Prado" },
    entry: { text: "Que a vida traga muitos sorvetes divididos!", author: "Tia Norma" },
    table: "Mesa 4",
  },
  it: {
    reception: "Sala dei Glicini",
    parents: { one: "Marta ed Ettore Riva", two: "Silvia e Giorgio Conti" },
    godparents: ["Carolina e Stefano", "Lucia Riva", "Agnese e Davide"],
    party: ["Valentina", "Gioele", "Camilla", "Pietro"],
    story: [
      { title: "La fila in gelateria", date: "Gennaio 2020", text: "Volevamo entrambi l’ultima pallina di nocciola. L’abbiamo divisa." },
      { title: "Il trasloco", date: "2022", text: "Un appartamento piccolo, due biciclette e una gatta arrivata da sola." },
      { title: "La domanda", date: "L’estate scorsa", text: "Nella stessa gelateria, con lo stesso gusto." },
    ],
    memorial: { names: ["Nonna Elsa", "Nonno Tito"], message: "Oggi brindano anche loro con noi." },
    tea: { place: "Sala principale", relatives: "Genitori, nonni e zii", note: "Vi chiediamo di arrivare dieci minuti prima." },
    lodging: [
      { name: "Hotel del Parco", note: "A 10 minuti. Di’ che vieni al matrimonio e avrai uno sconto." },
      { name: "Locanda del Giardino", note: "Accanto alla villa, ideale per le famiglie." },
    ],
    transport: "Alle 3 di notte parte una navetta dalla festa al centro.",
    faq: [
      { question: "C’è parcheggio?", answer: "Sì, gratuito, all’ingresso della villa." },
      { question: "Posso portare i bambini?", answer: "Sì. Ci sarà un’area giochi con delle animatrici." },
    ],
    gifts: [
      { name: "Servizio di tazze", description: "In ceramica, per sei." },
      { name: "Coperta di lana", description: "Tessuta a mano." },
      { name: "Padella di ghisa", description: "Per i pancake della domenica." },
    ],
    quiz: [
      { text: "Dove si sono conosciuti?", options: ["In gelateria", "In treno", "A scuola"] },
      { text: "Come si chiama la gatta?", options: ["Batuffola", "Vaniglia", "Nuvola"] },
    ],
    song: { title: "Azzurro", artist: "Adriano Celentano", author: "Famiglia Conti" },
    entry: { text: "Che la vita vi regali tanti gelati da dividere!", author: "Zia Norma" },
    table: "Tavolo 4",
  },
  zh: {
    reception: "紫藤宴会厅",
    parents: { one: "李建国、陈秀英", two: "王志强、刘美兰" },
    godparents: ["赵敏、周杰", "李静", "孙悦、吴磊"],
    party: ["张雨", "刘洋", "陈晨", "小宝"],
    story: [
      { title: "冰淇淋店的队伍", date: "2020年1月", text: "我们都想要最后一勺焦糖冰淇淋，于是一人一半。" },
      { title: "搬到一起", date: "2022年", text: "一间小公寓、两辆自行车，还有一只自己找上门的猫。" },
      { title: "求婚", date: "去年夏天", text: "还是那家冰淇淋店，还是那个口味。" },
    ],
    memorial: { names: ["奶奶", "外公"], message: "今天，他们也与我们一同举杯。" },
    tea: { place: "主厅", relatives: "父母、祖父母及叔伯姑姨", note: "请提前十分钟到场。" },
    lodging: [
      { name: "公园酒店", note: "车程10分钟，说明参加婚礼可享优惠。" },
      { name: "花园客栈", note: "紧邻婚礼场地，适合家庭入住。" },
    ],
    transport: "凌晨3点有班车从宴会现场开往市中心。",
    faq: [
      { question: "有停车场吗？", answer: "有，入口处可免费停车。" },
      { question: "可以带孩子吗？", answer: "可以，现场设有儿童游乐区，并有专人照看。" },
    ],
    gifts: [
      { name: "陶瓷杯套装", description: "六只装。" },
      { name: "羊毛毯", description: "手工编织。" },
      { name: "铸铁锅", description: "周日做煎饼用。" },
    ],
    quiz: [
      { text: "他们在哪里相识？", options: ["冰淇淋店", "火车上", "学校里"] },
      { text: "他们的猫叫什么？", options: ["毛毛", "香草", "云朵"] },
    ],
    song: { title: "月亮代表我的心", artist: "邓丽君", author: "王家" },
    entry: { text: "愿你们的生活永远像冰淇淋一样甜！", author: "刘阿姨" },
    table: "4号桌",
  },
};

const sampleId = (index: number) => `00000000-0000-4000-9000-${String(index).padStart(12, "0")}`;

export const sampleGifts = (locale: InvitationLocale): Gift[] =>
  demoExtras[locale].gifts.map((gift, index) => ({ ...gift, id: sampleId(index), reservedBy: index === 1 ? "-" : null }));

export const sampleQuiz = (locale: InvitationLocale): QuizQuestion[] =>
  demoExtras[locale].quiz.map(({ text, options }, index) => ({
    id: sampleId(100 + index),
    text,
    options: options.map((option, at) => ({ id: sampleId(200 + index * 10 + at), text: option })),
    correctId: sampleId(200 + index * 10),
  }));
