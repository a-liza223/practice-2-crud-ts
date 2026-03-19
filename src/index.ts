import inquirer from 'inquirer';
import * as readline from 'readline';

interface Car {
  id: number;
  manufacturer: string;
  model: string;
  year: number;
  condition: 'new' | 'used';
  price: number;
}

class CarCatalog {
  private cars: Car[] = [];
  private nextId: number = 1;

  createCar(
    manufacturer: string,
    model: string,
    year: number,
    condition: 'new' | 'used',
    price: number
  ): Car {
    const newCar: Car = {
      id: this.nextId++,
      manufacturer,
      model,
      year,
      condition,
      price,
    };
    this.cars.push(newCar);
    console.log(`✅ Машина добавлена: ${newCar.manufacturer} ${newCar.model}`);
    return newCar;
  }

  readAllCars(): Car[] {
    return this.cars;
  }

  readCarById(id: number): Car | undefined {
    return this.cars.find((car) => car.id === id);
  }

  updateCar(id: number, updates: Partial<Car>): boolean {
    const carIndex = this.cars.findIndex((car) => car.id === id);
    if (carIndex === -1) {
      console.log(`❌ Машина с ID ${id} не найдена`);
      return false;
    }
    this.cars[carIndex] = { ...this.cars[carIndex], ...updates, id };
    console.log(`✅ Машина с ID ${id} обновлена`);
    return true;
  }

  deleteCar(id: number): boolean {
    const carIndex = this.cars.findIndex((car) => car.id === id);
    if (carIndex === -1) {
      console.log(`❌ Машина с ID ${id} не найдена`);
      return false;
    }
    const deletedCar = this.cars.splice(carIndex, 1);
    console.log(
      `✅ Машина удалена: ${deletedCar[0].manufacturer} ${deletedCar[0].model}`
    );
    return true;
  }

  displayAllCars(): void {
    if (this.cars.length === 0) {
      console.log('📭 Каталог пуст');
      return;
    }
    console.log('\n🚗 Каталог машин:');
    console.log('='.repeat(100));
    console.log(
      `${'ID'.padEnd(5)} | ${'Производитель'.padEnd(20)} | ${'Модель'.padEnd(20)} | ${'Год'.padEnd(6)} | ${'Состояние'.padEnd(10)} | ${'Цена'.padEnd(10)}`
    );
    console.log('-'.repeat(100));
    this.cars.forEach((car) => {
      const conditionText = car.condition === 'new' ? 'Новая' : 'Б/У';
      console.log(
        `${car.id.toString().padEnd(5)} | ${car.manufacturer.padEnd(20)} | ${car.model.padEnd(20)} | ${car.year.toString().padEnd(6)} | ${conditionText.padEnd(10)} | $${car.price.toFixed(2).padEnd(9)}`
      );
    });
    console.log('='.repeat(100));
    console.log(`Всего машин: ${this.cars.length}\n`);
  }
}

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function askQuestion(query: string): Promise<string> {
  return new Promise((resolve) => {
    rl.question(query, (answer: string) => {
      resolve(answer);
    });
  });
}

async function main(): Promise<void> {
  const catalog = new CarCatalog();

  console.log('\n' + '🚗'.repeat(25));
  console.log('ДОБРО ПОЖАЛОВАТЬ В КАТАЛОГ АВТОМОБИЛЕЙ!');
  console.log('🚗'.repeat(25));
  console.log('\nСистема управления каталогом машин дилерского центра');
  console.log('Реализованы CRUD операции: Create, Read, Update, Delete\n');

  let exit = false;

  while (!exit) {
    console.log('\n' + '='.repeat(50));
    console.log('📋 МЕНЮ:');
    console.log('1. ➕ Добавить новую машину');
    console.log('2. 📋 Показать все машины');
    console.log('3. 🔍 Найти машину по ID');
    console.log('4. ✏️  Обновить информацию о машине');
    console.log('5. 🗑️  Удалить машину');
    console.log('6. 🚪 Выход');
    console.log('='.repeat(50));

    const choice = await askQuestion('Выберите пункт меню (1-6): ');

    switch (choice.trim()) {
      case '1': {
        console.log('\n➕ ДОБАВЛЕНИЕ НОВОЙ МАШИНЫ\n');
        
        const manufacturer = await askQuestion('Производитель (например, Toyota): ');
        if (!manufacturer.trim()) {
          console.log('❌ Введите производителя!');
          break;
        }

        const model = await askQuestion('Модель (например, Camry): ');
        if (!model.trim()) {
          console.log('❌ Введите модель!');
          break;
        }

        const yearStr = await askQuestion('Год выпуска: ');
        const year = parseInt(yearStr);
        if (isNaN(year) || year < 1900 || year > 2026) {
          console.log('❌ Год должен быть от 1900 до 2026!');
          break;
        }

        const conditionInput = await askQuestion('Состояние (new/used): ');
        const condition: 'new' | 'used' = conditionInput.trim().toLowerCase() === 'new' ? 'new' : 'used';

        const priceStr = await askQuestion('Цена (в долларах): ');
        const price = parseFloat(priceStr);
        if (isNaN(price) || price <= 0) {
          console.log('❌ Цена должна быть больше 0!');
          break;
        }

        catalog.createCar(manufacturer, model, year, condition, price);
        break;
      }

      case '2':
        catalog.displayAllCars();
        break;

      case '3': {
        const idStr = await askQuestion('\nВведите ID машины для поиска: ');
        const id = parseInt(idStr);
        const car = catalog.readCarById(id);
        if (car) {
          console.log('\n✅ МАШИНА НАЙДЕНА:');
          console.log('-'.repeat(50));
          console.log(`ID: ${car.id}`);
          console.log(`Производитель: ${car.manufacturer}`);
          console.log(`Модель: ${car.model}`);
          console.log(`Год выпуска: ${car.year}`);
          console.log(`Состояние: ${car.condition === 'new' ? 'Новая' : 'Б/У'}`);
          console.log(`Цена: $${car.price.toFixed(2)}`);
          console.log('-'.repeat(50));
        } else {
          console.log(`❌ Машина с ID ${id} не найдена`);
        }
        break;
      }

      case '4': {
        const idStr = await askQuestion('\nВведите ID машины для обновления: ');
        const id = parseInt(idStr);

        const existingCar = catalog.readCarById(id);
        if (!existingCar) {
          console.log(`❌ Машина с ID ${id} не найдена`);
          break;
        }

        console.log('\n✏️  ОБНОВЛЕНИЕ ИНФОРМАЦИИ');
        console.log('Доступные поля: manufacturer, model, year, condition, price');
        const field = await askQuestion('Какое поле обновить: ');
        const value = await askQuestion('Новое значение: ');

        const updates: any = {};

        if (field === 'year') {
          const yearValue = parseInt(value);
          if (isNaN(yearValue) || yearValue < 1900 || yearValue > 2026) {
            console.log('❌ Неверный год!');
            break;
          }
          updates.year = yearValue;
        } else if (field === 'price') {
          const priceValue = parseFloat(value);
          if (isNaN(priceValue) || priceValue <= 0) {
            console.log('❌ Неверная цена!');
            break;
          }
          updates.price = priceValue;
        } else if (field === 'condition') {
          updates.condition = value.trim().toLowerCase() === 'new' ? 'new' : 'used';
        } else if (field === 'manufacturer' || field === 'model') {
          updates[field] = value;
        } else {
          console.log('❌ Неверное имя поля!');
          break;
        }

        catalog.updateCar(id, updates);
        break;
      }

      case '5': {
        const idStr = await askQuestion('\nВведите ID машины для удаления: ');
        const id = parseInt(idStr);
        catalog.deleteCar(id);
        break;
      }

      case '6':
        console.log('\n👋 Спасибо за использование каталога! До свидания!\n');
        exit = true;
        rl.close();
        break;

      default:
        console.log('❌ Неверный выбор! Пожалуйста, введите число от 1 до 6.');
    }
  }
}

main().catch((error) => {
  console.error('Ошибка при запуске приложения:', error);
  process.exit(1);
});