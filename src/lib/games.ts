export type Game = {
  slug: string; name: string; description: string; category: string;
  symbol: string; tag: string; color: string; players: string;
  status: "planned" | "in-development";
};

export const games: Game[] = [
  { slug:"chess", name:"Chess", description:"A little strategy goes a long way.", category:"Strategy", symbol:"♞", tag:"Think ahead", color:"#E8DDF7", players:"2", status:"in-development" },
  { slug:"ludo", name:"Ludo", description:"Roll the dice and race your way home.", category:"Classic board game", symbol:"●", tag:"Roll & race", color:"#DDF0E4", players:"2–4", status:"planned" },
  { slug:"snakes-and-ladders", name:"Snakes & Ladders", description:"Climb high, slide down, try again.", category:"Classic board game", symbol:"↗", tag:"Lucky moves", color:"#FBE5D7", players:"2–4", status:"planned" },
  { slug:"tic-tac-toe", name:"Tic-Tac-Toe", description:"A tiny board. A surprisingly big battle.", category:"Quick play", symbol:"✕", tag:"Quick match", color:"#F9E4ED", players:"2", status:"planned" },
  { slug:"connect-four", name:"Connect Four", description:"Line up four before your rival does.", category:"Strategy", symbol:"▦", tag:"Line it up", color:"#FCECC9", players:"2", status:"planned" },
  { slug:"minesweeper", name:"Minesweeper", description:"A careful click can make all the difference.", category:"Puzzle", symbol:"✺", tag:"Stay sharp", color:"#DDECF4", players:"1", status:"planned" },
  { slug:"memory-match", name:"Memory Match", description:"Flip, remember and find every pair.", category:"Puzzle", symbol:"▧", tag:"Find pairs", color:"#E9E3FA", players:"1–2", status:"planned" },
  { slug:"sudoku", name:"Sudoku", description:"Give your brain a satisfying little workout.", category:"Puzzle", symbol:"9", tag:"Number logic", color:"#E2EFE8", players:"1", status:"planned" }
];
