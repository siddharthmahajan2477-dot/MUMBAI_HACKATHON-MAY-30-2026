const { ethers } = require("ethers");
const provider = new ethers.JsonRpcProvider("https://sepolia.base.org");

async function check() {
    console.log("Cert:", (await provider.getCode("0x5FbDB2315678afecb367f032d93F642f64180aa3")).length);
    console.log("Badge:", (await provider.getCode("0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512")).length);
    console.log("Ticket:", (await provider.getCode("0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0")).length);
}

check();
