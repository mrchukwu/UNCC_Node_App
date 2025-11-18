const fs = require("fs/promises");

(async () => {
  const createFile = async (path) => {

    try{
      //we want to check wether or not we aleady have the file
        const existingFileHandle = await fs.open(path, "r");
        existingFileHandle.close();

        //we already have that file...
      return console.log(`The file ${path} already exists}`);
    
    } catch (e) {
      //create the file
      const newFileHandle = await fs.open(path, "w");
      console.log(`A new file ${path} was created  sucessfully!`);
      newFileHandle.close();
    }

  }


  // comands
  const CREATE_FILE = "create a file";

  const commandFileHandler = await fs.open("./command.txt", "r");

  commandFileHandler.on("change", async () => {
    //get the file size
    const size = (await commandFileHandler.stat()).size;
    //allocate our buffer wwith the size of the file
    const buff = Buffer.alloc(size);
    //the location at which we want to start filling our buffer
    const offset = 0;
    //how many bytes we want to read
    const length = buff.byteLength;
    //the position that we want to start reading from to the end of the file
    const position = 0;

    // Read the updated content
    await commandFileHandler.read(buff, offset, length, position);

    //reading the content from the buffer
    //decorder 01 => meaningful
    //encoder meaningful => 01

    const command = buff.toString("utf-8");

    if(command.includes(CREATE_FILE)){
      const filePath = command.substring(CREATE_FILE.length + 1);
      createFile(filePath);
    }
  });

  //Wacher...
  const watcher = fs.watch("./command.txt");
  for await (const event of watcher) {
    if (event.eventType === "change") {
      console.log("The file was changed!");
      commandFileHandler.emit("change");
    }
  }

})();
